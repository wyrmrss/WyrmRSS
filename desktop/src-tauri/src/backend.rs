use crate::{
    auth::{self},
    error::{WyrmDesktopError, WyrmDesktopResult},
};
use actix_files::{Files, NamedFile};
use actix_web::{App, HttpServer, middleware::DefaultHeaders, web};
use api_utils::context::WyrmContext;
use database::models::instance::LocalInstance;
use rand::{RngExt, distr::Alphanumeric};
use std::{
    net::{IpAddr, Ipv4Addr, TcpListener},
    path::PathBuf,
    sync::{Arc, RwLock},
};
use tracing::{info, warn};
use wyrm_auth::Auth;
use wyrm_rss::{
    scheduled_tasks,
    worker::{FeedWorker, WorkerCommand},
};
use wyrm_utils::{
    config::WyrmStartupConfig,
    error::{DatabaseError, HttpServerError},
};

/// Content Security Policy for the frontend.
/// Keep in sync with web/nginx.conf.
const FRONTEND_CSP: &str = "default-src 'self'; \
    script-src 'self' www.youtube.com https://s.ytimg.com; \
    style-src 'self'; \
    img-src 'self' https: http: data:; \
    media-src 'self' https: http: blob:; \
    connect-src 'self' https:; \
    worker-src 'self' blob:; \
    frame-src www.youtube.com; \
    object-src 'none'; \
    base-uri 'self'; \
    form-action 'self'; \
    frame-ancestors 'none'";

/// How to reach the embedded backend and sign the window in.
pub struct ServerInfo {
    pub base_url: String,
    pub launch_token: String,
}

/// Nothing to tear down: SQLite has no server process, and the pool's
/// connections flush and close on drop. Kept as a no-op so the exit paths in
/// `lib.rs` (window close, Ctrl+C) stay unchanged, and so there's somewhere
/// obvious to hang a WAL checkpoint if that ever proves necessary.
pub async fn shutdown() {}

/// Database filename inside the app-data directory. WAL mode puts `-wal` and
/// `-shm` sidecars next to it.
const DATABASE_FILE: &str = "wyrm.db";

/// Fixed so localStorage, which is kept per origin, survives restarts.
const DEFAULT_PORT: u16 = 47100;

/// `WYRM_PORT` if it's set to a valid port, otherwise [`DEFAULT_PORT`].
fn preferred_port() -> u16 {
    std::env::var("WYRM_PORT")
        .ok()
        .and_then(|port| port.parse().ok())
        .unwrap_or(DEFAULT_PORT)
}

pub async fn start_backend(app: &tauri::AppHandle) -> WyrmDesktopResult<ServerInfo> {
    use tauri::Manager;

    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| WyrmDesktopError::AppDataDir(e.to_string()))?;

    // The frontend build, copied in by `bundle.resources` in tauri.conf.json.
    // actix serves it so the page and API share an origin and cookie auth works.
    let frontend_dir = app
        .path()
        .resource_dir()
        .map_err(|e| WyrmDesktopError::ResourceDir(e.to_string()))?
        .join("dist");

    let info = bootstrap(data_dir, frontend_dir, preferred_port()).await?;

    Ok(info)
}

/// Opens the SQLite database in the given app-data directory, migrates it and
/// starts the actix backend, returning how to reach it. Kept independent of
/// `AppHandle` so it can be exercised directly (e.g. from tests) without a
/// GUI/display. `frontend_dir` is the built frontend actix serves at `/`.
/// `port` 0 lets the OS pick one.
pub async fn bootstrap(
    data_dir: PathBuf,
    frontend_dir: PathBuf,
    port: u16,
) -> WyrmDesktopResult<ServerInfo> {
    std::fs::create_dir_all(&data_dir)?;

    // Signs the window in as the admin (user 1) through /desktop-signin.
    let token: String = rand::rng()
        .sample_iter(&Alphanumeric)
        .take(32)
        .map(char::from)
        .collect();

    // For the sqlite backend `database_connection` is a file path, not a URL.
    // SQLite creates the file on first open, so there's nothing to provision.
    let db_path = data_dir.join(DATABASE_FILE);
    info!("Using database at {}", db_path.display());

    let mut startup_conf = WyrmStartupConfig {
        database_connection: db_path.to_string_lossy().into_owned(),
        bind: IpAddr::V4(Ipv4Addr::LOCALHOST),
        ..Default::default()
    };

    info!("Establishing database connection for migrations");
    let mut db_sync_conn = database::establish_sync_connection(&startup_conf)?;

    info!("Running database migrations");
    database::run_migrations(&mut db_sync_conn)
        .map_err(|e| wyrm_utils::error::WyrmError::from(DatabaseError::MigrationError(e)))?;

    info!("Creating database pool");
    let db_pool = database::create_pool(&startup_conf).await?;

    let local_instance = LocalInstance::get(&db_pool).await?;
    let local_instance = Arc::new(RwLock::new(local_instance));

    let (tx, rx) = tokio::sync::mpsc::channel::<WorkerCommand>(1);

    let ctx = web::Data::new(WyrmContext {
        db_pool: db_pool.clone(),
        local_instance: local_instance.clone(),
        worker_tx: tx,
        run_as_demo: false,
    });

    scheduled_tasks::spawn(db_pool.clone());

    tokio::spawn(async move {
        let mut rss_worker = FeedWorker::new(db_pool, local_instance);
        let _ = rss_worker.run(rx).await;
    });

    info!("Starting up embedded HTTP server");
    let listener = match TcpListener::bind((startup_conf.bind, port)) {
        Ok(listener) => listener,
        Err(err) => {
            warn!(
                "port {port} is unavailable ({err}), using a random port, so settings saved in the browser won't load"
            );
            TcpListener::bind((startup_conf.bind, 0))?
        }
    };
    let port = listener.local_addr()?.port();

    startup_conf.public_url = format!("http://127.0.0.1:{port}");

    // api_routes wraps its protected routes in wyrm_auth's middleware, which needs `Auth`.
    let auth = web::Data::new(Auth::new(&startup_conf)?);
    let launch_token = web::Data::new(auth::LaunchToken::new(token.clone()));

    let server = HttpServer::new(move || {
        let app = App::new()
            .app_data(ctx.clone())
            .app_data(auth.clone())
            .app_data(launch_token.clone())
            .route("/desktop-signin", web::get().to(auth::sign_in))
            .configure(api_routes::config);

        // Serve the frontend.
        // Registered after the API routes so `/` doesn't catch `/api`.
        let index = frontend_dir.join("index.html");
        app.service(
            web::scope("")
                .wrap(DefaultHeaders::new().add(("Content-Security-Policy", FRONTEND_CSP)))
                .service(
                    Files::new("/", &frontend_dir)
                        .index_file("index.html")
                        // Paths that aren't files are client-side routes like /settings.
                        .default_handler(web::to(move || {
                            std::future::ready(NamedFile::open(&index))
                        })),
                ),
        )
    })
    .listen(listener)
    .map_err(HttpServerError::BindError)
    .map_err(wyrm_utils::error::WyrmError::from)?
    .run();

    tokio::spawn(server);

    Ok(ServerInfo {
        base_url: format!("http://127.0.0.1:{port}"),
        launch_token: token,
    })
}

/// Starts a backend on a fresh SQLite database in its own temp dir, so tests
/// can run in parallel. Returns the dir for the test to remove.
#[cfg(test)]
pub(crate) async fn start_test_backend() -> (ServerInfo, PathBuf) {
    let _ = tracing_subscriber::fmt()
        .with_max_level(tracing::Level::DEBUG)
        .try_init();

    let suffix: String = rand::rng()
        .sample_iter(&Alphanumeric)
        .take(8)
        .map(char::from)
        .collect();
    let data_dir = std::env::temp_dir().join(format!("wyrm-desktop-test-{suffix}"));

    // Tests only exercise the API, so an empty frontend folder is enough.
    let frontend_dir = data_dir.join("dist");
    std::fs::create_dir_all(&frontend_dir).expect("should create frontend dir");

    let info = bootstrap(data_dir.clone(), frontend_dir, 0)
        .await
        .expect("bootstrap should succeed");
    (info, data_dir)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Proves the desktop bootstrap end-to-end: create a SQLite database in a
    /// scratch dir, run migrations, start the actix server on an OS-assigned
    /// port, and hit a real API route through it.
    #[tokio::test(flavor = "multi_thread")]
    async fn bootstrap_serves_api_requests() {
        let (info, data_dir) = start_test_backend().await;

        // Public route, so no sign-in needed. Sign-in is tested in auth.rs.
        let res = reqwest::get(format!("{}/api/v1/instance", info.base_url))
            .await
            .expect("request should succeed");

        assert!(
            res.status().is_success(),
            "unexpected status: {}",
            res.status()
        );

        let _ = std::fs::remove_dir_all(&data_dir);
    }
}

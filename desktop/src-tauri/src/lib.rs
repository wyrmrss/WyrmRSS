mod auth;
mod backend;
mod error;

use tracing::error;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tracing_subscriber::fmt::init();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        // Restores the main window's size, position and maximized state on launch.
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .setup(|app| {
            let app_handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                match backend::start_backend(&app_handle).await {
                    Ok(server_info) => {
                        let signin = format!(
                            "{}/desktop-signin?token={}",
                            server_info.base_url, server_info.launch_token
                        );

                        let url = match tauri::Url::parse(&signin) {
                            Ok(url) => url,
                            Err(err) => return error!("invalid sign-in URL: {err}"),
                        };

                        // Built programmatically (not via tauri.conf.json) so on_navigation
                        // can send external links to the system browser instead of
                        // navigating the app's own window away, with no way back.
                        if let Err(err) = tauri::WebviewWindowBuilder::new(
                            &app_handle,
                            "main",
                            tauri::WebviewUrl::External(url),
                        )
                        .title("WyrmRSS")
                        .inner_size(1200.0, 800.0)
                        .min_inner_size(800.0, 600.0)
                        .resizable(true)
                        .fullscreen(false)
                        .on_navigation(|url| {
                            // Also covers nested frames: the YouTube player and its blank helper
                            // frames.
                            let is_internal = url.host_str() == Some("127.0.0.1")
                                || matches!(url.as_str(), "about:blank" | "about:srcdoc")
                                || (url.host_str() == Some("www.youtube.com")
                                    && url.path().starts_with("/embed/"))
                                || (cfg!(debug_assertions) && url.host_str() == Some("localhost"));
                            if !is_internal {
                                let _ = tauri_plugin_opener::open_url(url.as_str(), None::<&str>);
                            }
                            is_internal
                        })
                        .build()
                        {
                            error!("failed to open main window: {err}");
                        };
                    }
                    Err(err) => {
                        error!("failed to start embedded backend: {err}");

                        // The page reads window.startupError and shows it as text.
                        let error_json = serde_json::to_string(&err.to_string())
                            .expect("a string always serializes to JSON");

                        if let Err(err) = tauri::WebviewWindowBuilder::new(
                            &app_handle,
                            "main",
                            tauri::WebviewUrl::App("startup-error.html".into()),
                        )
                        .title("WyrmRSS")
                        .inner_size(1200.0, 800.0)
                        .min_inner_size(800.0, 600.0)
                        .initialization_script(format!("window.startupError = {error_json};"))
                        .build()
                        {
                            error!("failed to open startup error window: {err}");
                            app_handle.exit(1);
                        }
                    }
                }
            });

            // A terminal Ctrl+C sends SIGINT straight to the process with no
            // window-close event, so it bypasses the RunEvent::Exit handler
            // below unless we catch it explicitly here.
            let app_handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if tokio::signal::ctrl_c().await.is_ok() {
                    backend::shutdown().await;
                    app_handle.exit(0);
                }
            });

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|_app_handle, event| {
            if let tauri::RunEvent::Exit = event {
                tauri::async_runtime::block_on(backend::shutdown());
            }
        });
}

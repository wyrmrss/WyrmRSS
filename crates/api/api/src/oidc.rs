use actix_web::{
    HttpRequest,
    HttpResponse,
    http::header,
    web::{Data, Query},
};
use api_utils::context::WyrmContext;
use database::models::{
    instance::RegistrationMode,
    local_user::{LocalUser, LocalUserInsertForm, LocalUserUpdateForm},
    session::AuthMethod,
};
use serde::Deserialize;
use wyrm_auth::{
    Auth,
    oidc::{CompletedLogin, OidcIntent},
    session::{Authenticated, SessionManager},
};
use wyrm_utils::{
    error::{
        AuthError::{self, RegistrationClosed, UsernameTaken},
        DatabaseError::UniqueViolation,
        WyrmError,
    },
    result::WyrmResult,
};

#[derive(Deserialize)]
pub struct OidcLoginQuery {
    return_to: Option<String>,
    /// Link the identity to the signed-in user instead of signing in.
    #[serde(default)]
    link: bool,
}

#[derive(Deserialize)]
pub struct OidcCallbackQuery {
    state: Option<String>,
    code: Option<String>,
    error: Option<String>,
}

pub async fn login(
    query: Query<OidcLoginQuery>,
    auth: Data<Auth>,
    ctx: Data<WyrmContext>,
) -> WyrmResult<HttpResponse> {
    let oidc = auth.oidc()?;
    let OidcLoginQuery { return_to, link } = query.into_inner();

    if link && ctx.run_as_demo {
        return Ok(HttpResponse::SeeOther()
            .insert_header((header::LOCATION, "/?auth_error=demo_restricted"))
            .insert_header((header::CACHE_CONTROL, "no-store"))
            .finish());
    }

    let intent = if link {
        OidcIntent::Link
    } else {
        OidcIntent::SignIn
    };

    let (location, cookie) = match oidc.begin_login(return_to, intent).await {
        Ok((url, cookie)) => (url.to_string(), Some(cookie)),
        Err(error) => {
            tracing::warn!(%error, "OIDC login could not start");
            ("/?auth_error=oidc_unavailable".to_owned(), None)
        }
    };

    let mut response = HttpResponse::SeeOther();
    response
        .insert_header((header::LOCATION, location))
        .insert_header((header::CACHE_CONTROL, "no-store"));

    if let Some(cookie) = cookie {
        response.cookie(cookie);
    }

    Ok(response.finish())
}

/// A GET that can create a user or a session: the provider redirects the browser here.
pub async fn callback(
    req: HttpRequest,
    query: Query<OidcCallbackQuery>,
    ctx: Data<WyrmContext>,
    auth: Data<Auth>,
) -> WyrmResult<HttpResponse> {
    let oidc = auth.oidc()?;

    let mut response = HttpResponse::SeeOther();
    response
        .insert_header((header::CACHE_CONTROL, "no-store"))
        .insert_header((header::REFERRER_POLICY, "no-referrer"))
        .cookie(oidc.clear_login_cookie());

    match handle_callback(&req, query.into_inner(), &auth, &ctx).await {
        Ok((return_to, authenticated)) => {
            response.insert_header((header::LOCATION, return_to));

            authenticated.set_cookie(&mut response);
        }
        Err(error) => {
            tracing::warn!(%error, "OIDC login failed");

            let location = match error {
                WyrmError::Auth(AuthError::OidcSubjectAlreadyLinked(_)) => {
                    "/?auth_error=oidc_already_linked"
                }
                WyrmError::Auth(AuthError::UsernameTaken) => "/?auth_error=username_taken",
                WyrmError::Auth(AuthError::OidcSubjectNotLinked(_)) => {
                    "/?auth_error=oidc_not_linked"
                }
                _ => "/?auth_error=oidc",
            };

            response.insert_header((header::LOCATION, location));
        }
    }

    Ok(response.finish())
}

/// Verifies the callback with the provider, then signs in, links or signs up, depending on
/// what the login was started for.
async fn handle_callback(
    req: &HttpRequest,
    query: OidcCallbackQuery,
    auth: &Auth,
    ctx: &WyrmContext,
) -> WyrmResult<(String, Authenticated)> {
    if let Some(error) = query.error {
        return Err(AuthError::LoginFailed(format!("OIDC: provider returned {error}")).into());
    }

    let (Some(state), Some(code)) = (query.state, query.code) else {
        return Err(AuthError::LoginFailed("OIDC: missing state or code".into()).into());
    };

    let CompletedLogin {
        return_to,
        subject,
        intent,
    } = auth.oidc()?.complete_login(req, &state, &code).await?;

    let sessions = auth.sessions();

    let authenticated = match intent {
        OidcIntent::SignIn => signin(sessions, ctx, subject).await?,
        OidcIntent::Link => link(req, sessions, ctx, subject).await?,
        OidcIntent::SignUp {
            username,
            password_hash,
        } => signup(sessions, ctx, subject, username, password_hash).await?,
    };

    Ok((return_to, authenticated))
}

/// Starts a session for the user linked to `subject`.
async fn signin(
    sessions: &SessionManager,
    ctx: &WyrmContext,
    subject: String,
) -> WyrmResult<Authenticated> {
    let user = LocalUser::get_by_oidc_subject(&ctx.db_pool, &subject)
        .await?
        .ok_or_else(|| AuthError::OidcSubjectNotLinked(subject.clone()))?;

    sessions.create(&ctx.db_pool, user, AuthMethod::Oidc).await
}

/// Links `subject` to the signed-in user.
async fn link(
    req: &HttpRequest,
    sessions: &SessionManager,
    ctx: &WyrmContext,
    subject: String,
) -> WyrmResult<Authenticated> {
    let authenticated = sessions
        .authenticate(&ctx.db_pool, req)
        .await?
        .ok_or_else(|| AuthError::LoginFailed("OIDC: link requires a signed-in user".into()))?;

    let form = LocalUserUpdateForm {
        username: None,
        password_hash: None,
        oidc_subject: Some(subject.clone()),
        fever_api_key_hash: None,
    };

    let mut conn = ctx.db_pool.get().await?;
    LocalUser::update(&mut conn, authenticated.user.id, form)
        .await
        .map_err(|e| match e {
            // oidc_subject is the only unique column this update changes.
            WyrmError::Database(UniqueViolation(_)) => {
                AuthError::OidcSubjectAlreadyLinked(subject).into()
            }
            e => e,
        })?;

    Ok(authenticated)
}

/// Creates a user linked to `subject` and starts a session for it.
async fn signup(
    sessions: &SessionManager,
    ctx: &WyrmContext,
    subject: String,
    username: String,
    password_hash: Option<String>,
) -> WyrmResult<Authenticated> {
    if ctx.local_instance.read()?.registration_mode == RegistrationMode::Closed {
        return Err(WyrmError::Auth(RegistrationClosed));
    }

    // Checked first so a unique violation on insert can only mean the username is taken.
    if LocalUser::get_by_oidc_subject(&ctx.db_pool, &subject)
        .await?
        .is_some()
    {
        return Err(AuthError::OidcSubjectAlreadyLinked(subject).into());
    }

    let form = LocalUserInsertForm {
        username,
        password_hash,
        oidc_subject: Some(subject),
    };

    let user = LocalUser::create(&ctx.db_pool, form)
        .await
        .map_err(|e| match e {
            WyrmError::Database(UniqueViolation(_)) => WyrmError::Auth(UsernameTaken),
            e => e,
        })?;

    sessions.create(&ctx.db_pool, user, AuthMethod::Oidc).await
}

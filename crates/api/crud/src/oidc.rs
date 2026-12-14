use actix_web::{
    HttpRequest,
    HttpResponse,
    http::header,
    web::{Data, Json, Query},
};
use api_utils::{context::WyrmContext, responses::oidc::OidcSignupResponse};
use database::models::{instance::RegistrationMode, local_user::LocalUser};
use serde::Deserialize;
use wyrm_auth::{
    Auth,
    oidc::OidcIntent,
    password::{hash_password, validate_password},
    username::normalize_username,
};
use wyrm_utils::{
    error::{
        AuthError::{RegistrationClosed, UsernameTaken},
        WyrmError,
    },
    result::WyrmResult,
};

#[derive(Deserialize)]
pub struct OidcSignupQuery {
    return_to: Option<String>,
}

#[derive(Deserialize, ts_rs::TS)]
#[ts(export)]
pub struct OidcSignup {
    /// Asked for because providers don't have to send a username, and theirs can change or
    /// clash with an existing one.
    username: String,
    /// Optional sign-in fallback when password login is allowed.
    password: Option<String>,
}

/// Starts an OIDC sign-up. The callback creates the user once the provider confirms who they are.
pub async fn register(
    req: HttpRequest,
    query: Query<OidcSignupQuery>,
    Json(data): Json<OidcSignup>,
    ctx: Data<WyrmContext>,
    auth: Data<Auth>,
) -> WyrmResult<HttpResponse> {
    ctx.deny_in_demo()?;

    let oidc = auth.oidc()?;

    let sessions = auth.sessions();

    sessions.check_csrf(&req)?;

    if ctx.local_instance.read()?.registration_mode == RegistrationMode::Closed {
        return Err(WyrmError::Auth(RegistrationClosed));
    }

    let username = normalize_username(&data.username)?;

    // Someone can still take the username while the user is at the provider, so signup() checks
    // again.
    if LocalUser::get_by_username(&ctx.db_pool, &username)
        .await?
        .is_some()
    {
        return Err(WyrmError::Auth(UsernameTaken));
    }

    let password_hash = match data.password {
        Some(password) => {
            validate_password(&password)?;
            Some(hash_password(password).await?)
        }
        None => None,
    };

    let intent = OidcIntent::SignUp {
        username,
        password_hash,
    };

    let (url, cookie) = oidc
        .begin_login(query.into_inner().return_to, intent)
        .await?;

    Ok(HttpResponse::Ok()
        .insert_header((header::CACHE_CONTROL, "no-store"))
        .cookie(cookie)
        .json(OidcSignupResponse {
            url: url.to_string(),
        }))
}

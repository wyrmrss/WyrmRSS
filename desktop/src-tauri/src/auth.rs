use actix_web::{
    HttpResponse,
    http::header,
    web::{Data, Query},
};
use api_utils::context::WyrmContext;
use database::{
    models::{local_user::LocalUser, session::AuthMethod},
    newtypes::UserId,
};
use wyrm_auth::Auth;
use wyrm_utils::result::WyrmResult;

pub(crate) struct LaunchToken {
    token: String,
}

impl LaunchToken {
    pub(crate) fn new(token: String) -> Self {
        Self { token }
    }

    pub(crate) fn matches(&self, candidate: &str) -> bool {
        self.token == candidate
    }
}

#[derive(serde::Deserialize)]
pub(crate) struct DesktopSignInQuery {
    token: String,
}

/// Signs the webview in with the launch token, then loads the app.
pub(crate) async fn sign_in(
    query: Query<DesktopSignInQuery>,
    launch_token: Data<LaunchToken>,
    ctx: Data<WyrmContext>,
    auth: Data<Auth>,
) -> WyrmResult<HttpResponse> {
    if !launch_token.matches(&query.token) {
        return Ok(HttpResponse::Forbidden().finish());
    }

    let user = LocalUser::get(&ctx.db_pool, UserId(1)).await?;
    let authenticated = auth
        .sessions()
        .create(&ctx.db_pool, user, AuthMethod::Desktop)
        .await?;

    let mut response = HttpResponse::SeeOther();
    response.insert_header((header::LOCATION, "/"));
    authenticated.set_cookie(&mut response);
    Ok(response.finish())
}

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

    // Desktop sessions last for years, so delete the previous launch's before creating a new one.
    auth.sessions().revoke_all(&ctx.db_pool, user.id).await?;

    let authenticated = auth
        .sessions()
        .create(&ctx.db_pool, user, AuthMethod::Desktop)
        .await?;

    let mut response = HttpResponse::SeeOther();
    response.insert_header((header::LOCATION, "/"));
    authenticated.set_cookie(&mut response);
    Ok(response.finish())
}

#[cfg(test)]
mod tests {
    use crate::backend::{ServerInfo, start_test_backend};
    use reqwest::{StatusCode, header};

    // No redirects, so the sign-in response and its cookie can be read directly.
    fn client_without_redirects() -> reqwest::Client {
        reqwest::Client::builder()
            .redirect(reqwest::redirect::Policy::none())
            .build()
            .expect("client should build")
    }

    // Signs in with the launch token, sending `previous_cookie` like the webview would.
    // Returns the new session cookie as `name=value`.
    async fn sign_in(
        client: &reqwest::Client,
        info: &ServerInfo,
        previous_cookie: Option<&str>,
    ) -> String {
        let mut request = client.get(format!(
            "{}/desktop-signin?token={}",
            info.base_url, info.launch_token
        ));
        if let Some(cookie) = previous_cookie {
            request = request.header(header::COOKIE, cookie);
        }
        let signin = request
            .send()
            .await
            .expect("sign-in request should succeed");
        assert_eq!(signin.status(), StatusCode::SEE_OTHER);

        signin
            .headers()
            .get(header::SET_COOKIE)
            .and_then(|value| value.to_str().ok())
            .and_then(|value| value.split(';').next())
            .expect("sign-in should set a session cookie")
            .to_owned()
    }

    async fn settings_status(
        client: &reqwest::Client,
        info: &ServerInfo,
        cookie: &str,
    ) -> StatusCode {
        client
            .get(format!("{}/api/v1/settings", info.base_url))
            .header(header::COOKIE, cookie)
            .send()
            .await
            .expect("request should succeed")
            .status()
    }

    #[tokio::test(flavor = "multi_thread")]
    async fn sign_in_with_launch_token_sets_working_cookie() {
        let (info, data_dir) = start_test_backend().await;
        let client = client_without_redirects();

        let cookie = sign_in(&client, &info, None).await;
        assert_eq!(
            settings_status(&client, &info, &cookie).await,
            StatusCode::OK
        );

        let _ = std::fs::remove_dir_all(&data_dir);
    }

    #[tokio::test(flavor = "multi_thread")]
    async fn sign_in_revokes_previous_launch_session() {
        let (info, data_dir) = start_test_backend().await;
        let client = client_without_redirects();

        let first = sign_in(&client, &info, None).await;
        let second = sign_in(&client, &info, Some(&first)).await;
        assert_eq!(
            settings_status(&client, &info, &first).await,
            StatusCode::UNAUTHORIZED
        );
        assert_eq!(
            settings_status(&client, &info, &second).await,
            StatusCode::OK
        );

        let _ = std::fs::remove_dir_all(&data_dir);
    }

    #[tokio::test(flavor = "multi_thread")]
    async fn sign_in_rejects_wrong_token() {
        let (info, data_dir) = start_test_backend().await;

        let signin = client_without_redirects()
            .get(format!("{}/desktop-signin?token=wrong", info.base_url))
            .send()
            .await
            .expect("sign-in request should succeed");
        assert_eq!(signin.status(), StatusCode::FORBIDDEN);
        assert!(signin.headers().get(header::SET_COOKIE).is_none());

        let _ = std::fs::remove_dir_all(&data_dir);
    }
}

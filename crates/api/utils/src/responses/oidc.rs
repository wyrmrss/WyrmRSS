use serde::Serialize;

#[derive(Serialize, ts_rs::TS)]
#[ts(export)]
pub struct OidcSignupResponse {
    /// Provider URL the browser goes to next.
    pub url: String,
}

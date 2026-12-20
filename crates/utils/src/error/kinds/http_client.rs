use actix_web::http::StatusCode;

/// Errors from fetching a URL. These never reach a response, hence no code().
/// Callers map them to an error the user can see, like `FeedError` or `InputError`.
#[derive(thiserror::Error, Debug)]
pub enum HttpClientError {
    #[error("http error: {0}")]
    ClientError(#[from] reqwest::Error),
    #[error("invalid URL")]
    InvalidUrl,
    #[error("middleware error: {0}")]
    MiddlewareError(#[from] reqwest_middleware::Error),
    #[error("private address blocked")]
    PrivateAddressBlocked,
    #[error("redirect with credential to {0}")]
    RedirectWithCredential(String),
    #[error("response body exceeds {0} bytes")]
    ResponseTooLarge(usize),
    #[error("unauthorized")]
    Unauthorized,
}

impl HttpClientError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::ClientError(e) => match e.is_timeout() {
                true => StatusCode::GATEWAY_TIMEOUT,
                false => StatusCode::BAD_GATEWAY,
            },
            Self::InvalidUrl => StatusCode::BAD_REQUEST,
            Self::MiddlewareError(_) => StatusCode::BAD_GATEWAY,
            Self::PrivateAddressBlocked => StatusCode::BAD_REQUEST,
            Self::RedirectWithCredential(_) => StatusCode::BAD_REQUEST,
            Self::ResponseTooLarge(_) => StatusCode::BAD_GATEWAY,
            Self::Unauthorized => StatusCode::BAD_GATEWAY,
        }
    }
}

use actix_web::http::StatusCode;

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
    #[error("response body exceeds {0} bytes")]
    ResponseTooLarge(usize),
    #[error("unauthorized")]
    Unauthorized,
}

impl HttpClientError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::ClientError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::InvalidUrl => StatusCode::BAD_REQUEST,
            Self::MiddlewareError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::PrivateAddressBlocked => StatusCode::BAD_REQUEST,
            Self::ResponseTooLarge(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::Unauthorized => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }
}

use crate::error::WyrmErrorCode;
use actix_web::http::StatusCode;

#[derive(thiserror::Error, Debug)]
pub enum FeedError {
    #[error("rss parse feed error: {0}")]
    Parse(#[from] feed_rs::parser::ParseFeedError),

    // Discovery
    #[error("invalid feed url")]
    InvalidUrl,
    #[error("no feed found")]
    NoFeedFound,
    #[error("private address blocked")]
    PrivateAddressBlocked,
    #[error("redirect with credential")]
    RedirectWithCredential,
    #[error("unauthorized")]
    Unauthorized,
}

impl FeedError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::Parse(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::InvalidUrl => StatusCode::BAD_REQUEST,
            Self::NoFeedFound => StatusCode::BAD_REQUEST,
            Self::PrivateAddressBlocked => StatusCode::BAD_REQUEST,
            Self::RedirectWithCredential => StatusCode::BAD_REQUEST,
            Self::Unauthorized => StatusCode::BAD_REQUEST,
        }
    }

    pub fn code(&self) -> Option<WyrmErrorCode> {
        match self {
            Self::Parse(_) => Some(WyrmErrorCode::FeedInvalid),
            Self::InvalidUrl => Some(WyrmErrorCode::FeedInvalidUrl),
            Self::NoFeedFound => Some(WyrmErrorCode::NoFeedFound),
            Self::PrivateAddressBlocked => Some(WyrmErrorCode::FeedPrivateAddressBlocked),
            Self::RedirectWithCredential => Some(WyrmErrorCode::FeedRedirectWithCredential),
            Self::Unauthorized => Some(WyrmErrorCode::FeedUnauthorized),
        }
    }
}

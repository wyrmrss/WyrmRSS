use actix_web::{
    HttpResponse,
    error,
    http::{StatusCode, header::ContentType},
};
use diesel::result::DatabaseErrorKind;

mod code;
mod kinds;

pub use code::WyrmErrorCode;
pub use kinds::{
    AuthError,
    ConflictError,
    DatabaseError,
    FeedError,
    HttpClientError,
    InputError,
    OpmlError,
    RequestError,
    ServerError,
    WebhookError,
};

#[derive(thiserror::Error, Debug)]
pub enum WyrmError {
    #[error(transparent)]
    Auth(#[from] AuthError),
    #[error(transparent)]
    Conflict(#[from] ConflictError),
    #[error(transparent)]
    Database(#[from] DatabaseError),
    #[error(transparent)]
    Feed(#[from] FeedError),
    #[error(transparent)]
    HttpClient(#[from] HttpClientError),
    #[error(transparent)]
    InvalidInput(#[from] InputError),
    #[error(transparent)]
    Opml(#[from] OpmlError),
    #[error(transparent)]
    Request(#[from] RequestError),
    #[error(transparent)]
    Server(#[from] ServerError),
    #[error(transparent)]
    Webhook(#[from] WebhookError),
}

impl From<feed_rs::parser::ParseFeedError> for WyrmError {
    fn from(e: feed_rs::parser::ParseFeedError) -> Self {
        WyrmError::Feed(FeedError::Parse(e))
    }
}

impl From<config::ConfigError> for WyrmError {
    fn from(e: config::ConfigError) -> Self {
        WyrmError::Server(ServerError::Config(e.to_string()))
    }
}

impl From<reqwest::Error> for WyrmError {
    fn from(e: reqwest::Error) -> Self {
        if matches!(
            e.status(),
            Some(reqwest::StatusCode::UNAUTHORIZED | reqwest::StatusCode::FORBIDDEN)
        ) {
            return WyrmError::HttpClient(HttpClientError::Unauthorized);
        }

        WyrmError::HttpClient(HttpClientError::ClientError(e))
    }
}

impl From<reqwest_middleware::Error> for WyrmError {
    fn from(e: reqwest_middleware::Error) -> Self {
        WyrmError::HttpClient(HttpClientError::MiddlewareError(e))
    }
}

impl From<deadpool::managed::PoolError<diesel_async::pooled_connection::PoolError>> for WyrmError {
    fn from(e: deadpool::managed::PoolError<diesel_async::pooled_connection::PoolError>) -> Self {
        WyrmError::Database(DatabaseError::PoolError(e))
    }
}

impl From<diesel::result::ConnectionError> for WyrmError {
    fn from(e: diesel::result::ConnectionError) -> Self {
        WyrmError::Database(DatabaseError::ConnectionError(e))
    }
}
impl<T> From<std::sync::PoisonError<T>> for WyrmError {
    fn from(e: std::sync::PoisonError<T>) -> Self {
        WyrmError::Server(ServerError::LockPoisoned(e.to_string()))
    }
}

impl From<diesel::result::Error> for WyrmError {
    fn from(e: diesel::result::Error) -> Self {
        match e {
            diesel::result::Error::NotFound => WyrmError::Database(DatabaseError::NotFound),
            diesel::result::Error::DatabaseError(DatabaseErrorKind::UniqueViolation, _) => {
                WyrmError::Database(DatabaseError::UniqueViolation(e))
            }
            _ => WyrmError::Database(DatabaseError::QueryFailed(e)),
        }
    }
}

impl WyrmError {
    fn status(&self) -> StatusCode {
        match self {
            Self::Auth(error) => error.status(),
            Self::Conflict(error) => error.status(),
            Self::Database(error) => error.status(),
            Self::Feed(error) => error.status(),
            Self::HttpClient(error) => error.status(),
            Self::InvalidInput(error) => error.status(),
            Self::Opml(error) => error.status(),
            Self::Request(error) => error.status(),
            Self::Server(error) => error.status(),
            Self::Webhook(error) => error.status(),
        }
    }

    /// The code the frontend translates, see `WyrmErrorCode`.
    fn code(&self) -> Option<WyrmErrorCode> {
        match self {
            Self::Auth(error) => error.code(),
            Self::Conflict(error) => Some(error.code()),
            Self::Database(error) => error.code(),
            Self::Feed(error) => error.code(),
            Self::InvalidInput(error) => Some(error.code()),
            Self::Opml(error) => error.code(),
            Self::Request(error) => Some(error.code()),
            Self::Webhook(error) => Some(error.code()),
            _ => None,
        }
    }

    /// Values for the placeholders in the code's translation, e.g. `{"min": 8}`.
    fn params(&self) -> Option<serde_json::Value> {
        match self {
            Self::InvalidInput(error) => error.params(),
            Self::Request(error) => error.params(),
            Self::Webhook(error) => error.params(),
            _ => None,
        }
    }

    /// Saved as a feed's `last_error`: a code the frontend translates, or `HTTP <status>`,
    /// which reads the same in every language.
    pub fn fetch_error(&self) -> String {
        let code = match self {
            Self::HttpClient(HttpClientError::ClientError(err)) => match err.status() {
                Some(status) => return format!("HTTP {}", status.as_u16()),
                None => WyrmErrorCode::FeedConnectionFailed,
            },
            Self::HttpClient(HttpClientError::Unauthorized) => WyrmErrorCode::FeedUnauthorized,
            Self::HttpClient(HttpClientError::RedirectWithCredential(_)) => {
                WyrmErrorCode::FeedRedirectWithCredential
            }
            Self::HttpClient(HttpClientError::ResponseTooLarge(_)) => WyrmErrorCode::FeedTooLarge,
            Self::HttpClient(HttpClientError::PrivateAddressBlocked) => {
                WyrmErrorCode::FeedPrivateAddressBlocked
            }
            Self::HttpClient(HttpClientError::InvalidUrl) => WyrmErrorCode::InvalidUrl,
            Self::Feed(FeedError::Parse(_)) => WyrmErrorCode::FeedInvalid,
            _ => WyrmErrorCode::FeedFetchFailed,
        };
        code.to_string()
    }
}

impl error::ResponseError for WyrmError {
    fn error_response(&self) -> HttpResponse {
        let status = self.status();
        // Server faults log the full error, expected client errors only at debug
        if status.is_server_error() {
            tracing::error!("{self}");
        } else {
            tracing::debug!("{self}");
        }
        // Only the code and its params are sent. The `#[error]` text stays in the log.
        let mut body = serde_json::json!({});
        if let Some(code) = self.code() {
            body["code"] = serde_json::json!(code);
        }
        if let Some(params) = self.params() {
            body["params"] = params;
        }
        HttpResponse::build(status)
            .insert_header(ContentType::json())
            .body(body.to_string())
    }

    fn status_code(&self) -> StatusCode {
        self.status()
    }
}

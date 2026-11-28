use actix_web::{
    HttpResponse,
    error,
    http::{StatusCode, header::ContentType},
};
use diesel::result::DatabaseErrorKind;

#[derive(thiserror::Error, Debug)]
pub enum AuthError {
    #[error("auth method disabled: {0}")]
    AuthMethodDisabled(String),
    #[error("invalid authentication configuration: {0}")]
    InvalidAuthConfig(String),
    #[error("authentication provider unavailable: {0}")]
    AuthProviderUnavailable(String),
    #[error("csrf check failed")]
    CsrfCheckFailed,
    #[error("login failed: {0}")]
    LoginFailed(String),
    #[error("password hashing failed: {0}")]
    PasswordHashing(String),
    #[error("invalid setup token")]
    InvalidSetupToken,
    #[error("invalid credentials")]
    InvalidCredentials,
    #[error("no user linked to OIDC subject {0}")]
    OidcSubjectNotLinked(String),
    #[error("operation requires admin privileges")]
    AdminRequired,
    #[error("account registration is closed")]
    RegistrationClosed,
}

#[derive(thiserror::Error, Debug)]
pub enum HttpClientError {
    #[error("unauthorized")]
    Unauthorized,
    #[error("http error: {0}")]
    ClientError(#[from] reqwest::Error),
    #[error("middleware error: {0}")]
    MiddlewareError(#[from] reqwest_middleware::Error),
    #[error("response body exceeds {0} bytes")]
    ResponseTooLarge(usize),
    #[error("private address blocked")]
    PrivateAddressBlocked,
    #[error("invalid URL")]
    InvalidUrl,
}

#[derive(thiserror::Error, Debug)]
pub enum HttpServerError {
    #[error("bind error: {0}")]
    BindError(#[from] std::io::Error),
}

#[derive(thiserror::Error, Debug)]
pub enum DatabaseError {
    #[error("pool error: {0}")]
    PoolError(deadpool::managed::PoolError<diesel_async::pooled_connection::PoolError>),
    #[error("pool builder error: {0}")]
    PoolBuildError(deadpool::managed::BuildError),
    #[error("connection error: {0}")]
    ConnectionError(diesel::result::ConnectionError),
    #[error("migration error: {0}")]
    MigrationError(Box<dyn std::error::Error + Send + Sync + 'static>),
    #[error("query failed: {0}")]
    QueryFailed(diesel::result::Error),
    #[error("unique violation: {0}")]
    UniqueViolation(diesel::result::Error),
    #[error("conflict: {0}")]
    Conflict(String),
    #[error("not found")]
    NotFound,
    #[error("connection timeout")]
    Timeout,
}

#[derive(thiserror::Error, Debug)]
pub enum WyrmError {
    #[error(transparent)]
    Auth(#[from] AuthError),
    #[error(transparent)]
    Database(#[from] DatabaseError),
    #[error("api restricted in demo mode")]
    DemoRestricted,
    #[error(transparent)]
    HttpServer(#[from] HttpServerError),
    #[error(transparent)]
    HttpClient(#[from] HttpClientError),
    #[error("rss parse feed error: {0}")]
    ParseFeedError(#[from] feed_rs::parser::ParseFeedError),
    #[error("xml serialize error: {0}")]
    XmlSerializeError(quick_xml::se::SeError),
    #[error("xml deserialize error: {0}")]
    XmlDeserializeError(quick_xml::de::DeError),
    #[error("rss worker error: {0}")]
    WorkerError(String),
    #[error("lock poisoned: {0}")]
    LockPoisoned(String),
    #[error("invalid webhook template: {0}")]
    WebhookTemplate(String),
    #[error("folder name cannot be empty")]
    EmptyFolderName,
    #[error("feed discovery failed: {0}")]
    FeedDiscovery(String),
    #[error("invalid config: {0}")]
    StartupConfigError(#[from] config::ConfigError),
    #[error("invalid input: {0}")]
    InvalidInput(String),
    #[error("too many requests: {0}")]
    TooManyRequests(String),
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
        WyrmError::LockPoisoned(e.to_string())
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
    /// A safe, client-facing message. Server faults collapse to a generic
    /// string so internal diesel/pool detail never reaches the response body;
    /// client errors expose only curated text.
    fn client_message(&self) -> &str {
        match self {
            WyrmError::HttpClient(HttpClientError::PrivateAddressBlocked) => {
                "private address blocked"
            }
            WyrmError::HttpClient(HttpClientError::InvalidUrl) => "invalid URL",
            WyrmError::Database(DatabaseError::NotFound) => "not found",
            WyrmError::Database(DatabaseError::Conflict(msg)) => msg,
            WyrmError::Database(DatabaseError::UniqueViolation(_)) => "conflict",
            WyrmError::DemoRestricted => "api restricted in demo mode",
            WyrmError::XmlDeserializeError(_) => "invalid request body",
            WyrmError::WebhookTemplate(msg) => msg,
            WyrmError::EmptyFolderName => "folder name cannot be empty",
            WyrmError::FeedDiscovery(msg) => msg,
            WyrmError::TooManyRequests(msg) => msg,
            WyrmError::Auth(AuthError::RegistrationClosed) => "account registration is closed",
            WyrmError::Auth(AuthError::AdminRequired) => "operation requires admin privileges",
            WyrmError::Auth(AuthError::InvalidAuthConfig(_)) => {
                "authentication is misconfigured on the server, see the server logs"
            }
            WyrmError::Auth(AuthError::InvalidSetupToken) => "invalid setup token",
            WyrmError::Auth(AuthError::InvalidCredentials) => "invalid username or password",
            WyrmError::Auth(AuthError::AuthMethodDisabled(_)) => "not found",
            WyrmError::Auth(AuthError::CsrfCheckFailed) => "csrf check failed",
            WyrmError::Auth(AuthError::LoginFailed(_)) => "login failed",
            WyrmError::Auth(AuthError::OidcSubjectNotLinked(_)) => {
                "no account is linked to this identity"
            }
            WyrmError::Auth(AuthError::AuthProviderUnavailable(_)) => {
                "authentication provider unavailable"
            }
            WyrmError::InvalidInput(msg) => msg,
            _ => "internal server error",
        }
    }

    /// Fixed name the frontend can match on. Unlike the message, it never gets reworded.
    /// This is useful when returning a 403 to the frontend due to the instance running
    /// in demo mode, where 403's can also be returned for other reasons.
    fn code(&self) -> Option<&'static str> {
        match self {
            WyrmError::DemoRestricted => Some("demo_restricted"),
            _ => None,
        }
    }

    /// Short curated message persisted as a feed's `last_error`; never includes the URL.
    pub fn fetch_error_message(&self) -> String {
        match self {
            WyrmError::HttpClient(HttpClientError::Unauthorized) => "Access denied".into(),
            WyrmError::HttpClient(HttpClientError::ClientError(err)) => err
                .status()
                .map(|status| format!("HTTP {}", status.as_u16()))
                .unwrap_or_else(|| "Connection failed".into()),
            WyrmError::HttpClient(HttpClientError::ResponseTooLarge(_)) => "Feed too large".into(),
            WyrmError::HttpClient(HttpClientError::PrivateAddressBlocked) => {
                "Private address blocked".into()
            }
            WyrmError::HttpClient(HttpClientError::InvalidUrl) => "Invalid URL".into(),
            WyrmError::ParseFeedError(_) => "Invalid feed".into(),
            WyrmError::Database(_) => "Database error".into(),
            _ => "Fetch failed".into(),
        }
    }
}

impl error::ResponseError for WyrmError {
    fn error_response(&self) -> HttpResponse {
        let status = self.status_code();
        // Log the full internal error for server faults; client errors
        // (404/409/400) are expected, so keep them at debug to avoid noise.
        if status.is_server_error() {
            tracing::error!("{self}");
        } else {
            tracing::debug!("{self}");
        }
        let mut body = serde_json::json!({ "error": self.client_message() });
        if let Some(code) = self.code() {
            body["code"] = code.into();
        }
        HttpResponse::build(status)
            .insert_header(ContentType::json())
            .body(body.to_string())
    }

    fn status_code(&self) -> StatusCode {
        match self {
            WyrmError::Database(DatabaseError::NotFound) => StatusCode::NOT_FOUND,
            WyrmError::Database(DatabaseError::UniqueViolation(_)) => StatusCode::CONFLICT,
            WyrmError::Database(DatabaseError::Conflict(_)) => StatusCode::CONFLICT,
            WyrmError::DemoRestricted => StatusCode::FORBIDDEN,
            WyrmError::XmlDeserializeError(_) => StatusCode::BAD_REQUEST,
            WyrmError::WebhookTemplate(_) => StatusCode::BAD_REQUEST,
            WyrmError::EmptyFolderName => StatusCode::BAD_REQUEST,
            WyrmError::FeedDiscovery(_) => StatusCode::BAD_REQUEST,
            WyrmError::HttpClient(HttpClientError::PrivateAddressBlocked) => {
                StatusCode::BAD_REQUEST
            }
            WyrmError::HttpClient(HttpClientError::InvalidUrl) => StatusCode::BAD_REQUEST,
            WyrmError::TooManyRequests(_) => StatusCode::TOO_MANY_REQUESTS,
            WyrmError::Auth(AuthError::RegistrationClosed) => StatusCode::FORBIDDEN,
            WyrmError::Auth(AuthError::AdminRequired) => StatusCode::FORBIDDEN,
            WyrmError::Auth(AuthError::InvalidSetupToken) => StatusCode::FORBIDDEN,
            WyrmError::Auth(AuthError::InvalidCredentials) => StatusCode::UNAUTHORIZED,
            WyrmError::Auth(AuthError::AuthMethodDisabled(_)) => StatusCode::NOT_FOUND,
            WyrmError::Auth(AuthError::CsrfCheckFailed) => StatusCode::FORBIDDEN,
            WyrmError::Auth(AuthError::LoginFailed(_)) => StatusCode::UNAUTHORIZED,
            WyrmError::Auth(AuthError::OidcSubjectNotLinked(_)) => StatusCode::UNAUTHORIZED,
            WyrmError::Auth(AuthError::AuthProviderUnavailable(_)) => {
                StatusCode::SERVICE_UNAVAILABLE
            }
            WyrmError::InvalidInput(_) => StatusCode::BAD_REQUEST,
            _ => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }
}

use crate::error::WyrmErrorCode;
use actix_web::http::StatusCode;

#[derive(thiserror::Error, Debug)]
pub enum DatabaseError {
    #[error("connection error: {0}")]
    ConnectionError(diesel::result::ConnectionError),
    #[error("migration error: {0}")]
    MigrationError(Box<dyn std::error::Error + Send + Sync + 'static>),
    #[error("not found")]
    NotFound,
    #[error("pool builder error: {0}")]
    PoolBuildError(deadpool::managed::BuildError),
    #[error("pool error: {0}")]
    PoolError(deadpool::managed::PoolError<diesel_async::pooled_connection::PoolError>),
    #[error("query failed: {0}")]
    QueryFailed(diesel::result::Error),
    #[error("connection timeout")]
    Timeout,
    #[error("unique violation: {0}")]
    UniqueViolation(diesel::result::Error),
}

impl DatabaseError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::ConnectionError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::MigrationError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::NotFound => StatusCode::NOT_FOUND,
            Self::PoolBuildError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::PoolError(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::QueryFailed(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::Timeout => StatusCode::INTERNAL_SERVER_ERROR,
            Self::UniqueViolation(_) => StatusCode::CONFLICT,
        }
    }

    pub fn code(&self) -> Option<WyrmErrorCode> {
        match self {
            Self::UniqueViolation(_) => Some(WyrmErrorCode::AlreadyExists),
            _ => None,
        }
    }
}

use actix_web::http::StatusCode;

#[derive(thiserror::Error, Debug)]
pub enum ServerError {
    #[error("bind error: {0}")]
    Bind(#[from] std::io::Error),
    #[error("invalid config: {0}")]
    Config(String),
    #[error("lock poisoned: {0}")]
    LockPoisoned(String),
    #[error("run error: {0}")]
    Run(std::io::Error),
    #[error("rss worker error: {0}")]
    Worker(String),
}

impl ServerError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::Bind(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::Config(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::LockPoisoned(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::Run(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::Worker(_) => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }
}

use crate::error::WyrmErrorCode;
use actix_web::http::StatusCode;

#[derive(thiserror::Error, Debug)]
pub enum WebhookError {
    #[error("invalid webhook template: {0}")]
    InvalidTemplate(String),
}

impl WebhookError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::InvalidTemplate(_) => StatusCode::BAD_REQUEST,
        }
    }

    pub fn code(&self) -> WyrmErrorCode {
        match self {
            Self::InvalidTemplate(_) => WyrmErrorCode::InvalidWebhookTemplate,
        }
    }

    pub fn params(&self) -> Option<serde_json::Value> {
        match self {
            Self::InvalidTemplate(detail) => Some(serde_json::json!({ "detail": detail })),
        }
    }
}

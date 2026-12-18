use crate::error::WyrmErrorCode;
use actix_web::http::StatusCode;

#[derive(thiserror::Error, Debug)]
pub enum RequestError {
    #[error("api restricted in demo mode")]
    DemoRestricted,
    #[error("feeds were refreshed recently, try again in {minutes} min")]
    RefreshCooldown { minutes: u64 },
}

impl RequestError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::DemoRestricted => StatusCode::FORBIDDEN,
            Self::RefreshCooldown { .. } => StatusCode::TOO_MANY_REQUESTS,
        }
    }

    pub fn code(&self) -> WyrmErrorCode {
        match self {
            Self::DemoRestricted => WyrmErrorCode::DemoRestricted,
            Self::RefreshCooldown { .. } => WyrmErrorCode::RefreshCooldown,
        }
    }

    /// `count` picks the plural form in the translation.
    pub fn params(&self) -> Option<serde_json::Value> {
        match self {
            Self::RefreshCooldown { minutes } => Some(serde_json::json!({ "count": minutes })),
            _ => None,
        }
    }
}

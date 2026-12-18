use crate::error::WyrmErrorCode;
use actix_web::http::StatusCode;

#[derive(thiserror::Error, Debug)]
pub enum ConflictError {
    #[error("instance already set up")]
    InstanceAlreadySetUp,
    #[error("an instance needs at least one admin")]
    LastAdmin,
    #[error("post already archived")]
    PostAlreadyArchived,
    #[error("key already bound to another shortcut")]
    ShortcutKeyTaken,
}

impl ConflictError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::InstanceAlreadySetUp => StatusCode::CONFLICT,
            Self::LastAdmin => StatusCode::CONFLICT,
            Self::PostAlreadyArchived => StatusCode::CONFLICT,
            Self::ShortcutKeyTaken => StatusCode::CONFLICT,
        }
    }

    pub fn code(&self) -> WyrmErrorCode {
        match self {
            Self::InstanceAlreadySetUp => WyrmErrorCode::InstanceAlreadySetUp,
            Self::LastAdmin => WyrmErrorCode::LastAdmin,
            Self::PostAlreadyArchived => WyrmErrorCode::PostAlreadyArchived,
            Self::ShortcutKeyTaken => WyrmErrorCode::ShortcutKeyTaken,
        }
    }
}

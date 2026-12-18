use crate::error::WyrmErrorCode;
use actix_web::http::StatusCode;
use serde_json::json;

#[derive(thiserror::Error, Debug)]
pub enum InputError {
    // Account
    #[error("current password is incorrect")]
    CurrentPasswordIncorrect,
    #[error("current password is required")]
    CurrentPasswordRequired,
    #[error("username must be {min} to {max} characters: letters, digits and _")]
    InvalidUsername { min: usize, max: usize },
    #[error("password is incorrect")]
    PasswordIncorrect,
    #[error("password is required")]
    PasswordRequired,
    #[error("password must be at most {max} characters")]
    PasswordTooLong { max: usize },
    #[error("password must be at least {min} characters")]
    PasswordTooShort { min: usize },
    #[error("new password must differ from the current one")]
    PasswordUnchanged,
    #[error("type your username to confirm")]
    UsernameNotConfirmed,

    // URLs
    #[error("invalid URL")]
    InvalidUrl,
    #[error("URL must be HTTP(S)")]
    InvalidUrlScheme,

    // RSSHub
    #[error("RSSHub route cannot be empty")]
    EmptyRsshubRoute,
    #[error("RSSHub instance must be an HTTP(S) base URL without credentials, query or fragment")]
    InvalidRsshubInstance,
    #[error("Invalid RSSHub route")]
    InvalidRsshubRoute,
    #[error("Not an rsshub:// URL")]
    NotRsshubUrl,
    #[error("Set an RSSHub instance in Settings before adding rsshub:// feeds")]
    RsshubInstanceNotSet,
    #[error("RSSHub route must stay within the configured instance")]
    RsshubRouteOutsideInstance,

    // Host credentials
    #[error("secret cannot be empty")]
    EmptyCredentialSecret,
    #[error("username cannot be empty")]
    EmptyCredentialUsername,
    #[error("invalid header name or value")]
    InvalidHeader,
    #[error("invalid host")]
    InvalidHost,

    // Shortcuts
    #[error("key cannot be empty")]
    EmptyShortcutKey,

    // Folders
    #[error("folder name cannot be empty")]
    EmptyFolderName,
}

impl InputError {
    pub fn status(&self) -> StatusCode {
        StatusCode::BAD_REQUEST
    }

    pub fn code(&self) -> WyrmErrorCode {
        match self {
            Self::CurrentPasswordIncorrect => WyrmErrorCode::CurrentPasswordIncorrect,
            Self::CurrentPasswordRequired => WyrmErrorCode::CurrentPasswordRequired,
            Self::InvalidUsername { .. } => WyrmErrorCode::InvalidUsername,
            Self::PasswordIncorrect => WyrmErrorCode::PasswordIncorrect,
            Self::PasswordRequired => WyrmErrorCode::PasswordRequired,
            Self::PasswordTooLong { .. } => WyrmErrorCode::PasswordTooLong,
            Self::PasswordTooShort { .. } => WyrmErrorCode::PasswordTooShort,
            Self::PasswordUnchanged => WyrmErrorCode::PasswordUnchanged,
            Self::UsernameNotConfirmed => WyrmErrorCode::UsernameNotConfirmed,
            Self::InvalidUrl => WyrmErrorCode::InvalidUrl,
            Self::InvalidUrlScheme => WyrmErrorCode::InvalidUrlScheme,
            Self::EmptyRsshubRoute => WyrmErrorCode::EmptyRsshubRoute,
            Self::InvalidRsshubInstance => WyrmErrorCode::InvalidRsshubInstance,
            Self::InvalidRsshubRoute => WyrmErrorCode::InvalidRsshubRoute,
            Self::NotRsshubUrl => WyrmErrorCode::NotRsshubUrl,
            Self::RsshubInstanceNotSet => WyrmErrorCode::RsshubInstanceNotSet,
            Self::RsshubRouteOutsideInstance => WyrmErrorCode::RsshubRouteOutsideInstance,
            Self::EmptyCredentialSecret => WyrmErrorCode::EmptyCredentialSecret,
            Self::EmptyCredentialUsername => WyrmErrorCode::EmptyCredentialUsername,
            Self::InvalidHeader => WyrmErrorCode::InvalidHeader,
            Self::InvalidHost => WyrmErrorCode::InvalidHost,
            Self::EmptyShortcutKey => WyrmErrorCode::EmptyShortcutKey,
            Self::EmptyFolderName => WyrmErrorCode::EmptyFolderName,
        }
    }

    pub fn params(&self) -> Option<serde_json::Value> {
        match self {
            Self::InvalidUsername { min, max } => Some(json!({ "min": min, "max": max })),
            Self::PasswordTooLong { max } => Some(json!({ "max": max })),
            Self::PasswordTooShort { min } => Some(json!({ "min": min })),
            _ => None,
        }
    }
}

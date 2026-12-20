use crate::error::WyrmErrorCode;
use actix_web::http::StatusCode;

#[derive(thiserror::Error, Debug)]
pub enum AuthError {
    #[error("operation requires admin privileges")]
    AdminRequired,
    #[error("auth method disabled: {0}")]
    AuthMethodDisabled(String),
    #[error("authentication provider unavailable: {0}")]
    AuthProviderUnavailable(String),
    #[error("use the Account section to delete your own account")]
    CannotDeleteSelf,
    #[error("csrf check failed")]
    CsrfCheckFailed,
    #[error("invalid authentication configuration: {0}")]
    InvalidAuthConfig(String),
    #[error("invalid username or password")]
    InvalidCredentials,
    #[error("invalid setup token")]
    InvalidSetupToken,
    #[error("login failed: {0}")]
    LoginFailed(String),
    #[error("OIDC subject {0} is already linked to a user")]
    OidcSubjectAlreadyLinked(String),
    #[error("no user linked to OIDC subject {0}")]
    OidcSubjectNotLinked(String),
    #[error("password hashing failed: {0}")]
    PasswordHashing(String),
    #[error("sign in again to make this change")]
    RecentSignInRequired,
    #[error("account registration is closed")]
    RegistrationClosed,
    #[error("sign-in required")]
    SignInRequired,
    #[error("username is already taken")]
    UsernameTaken,
}

impl AuthError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::AdminRequired => StatusCode::FORBIDDEN,
            Self::AuthMethodDisabled(_) => StatusCode::NOT_FOUND,
            Self::AuthProviderUnavailable(_) => StatusCode::SERVICE_UNAVAILABLE,
            Self::CannotDeleteSelf => StatusCode::BAD_REQUEST,
            Self::CsrfCheckFailed => StatusCode::FORBIDDEN,
            Self::InvalidAuthConfig(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::InvalidCredentials => StatusCode::UNAUTHORIZED,
            Self::InvalidSetupToken => StatusCode::FORBIDDEN,
            Self::LoginFailed(_) => StatusCode::UNAUTHORIZED,
            Self::OidcSubjectAlreadyLinked(_) => StatusCode::CONFLICT,
            Self::OidcSubjectNotLinked(_) => StatusCode::UNAUTHORIZED,
            Self::PasswordHashing(_) => StatusCode::INTERNAL_SERVER_ERROR,
            Self::RecentSignInRequired => StatusCode::FORBIDDEN,
            Self::RegistrationClosed => StatusCode::FORBIDDEN,
            Self::SignInRequired => StatusCode::UNAUTHORIZED,
            Self::UsernameTaken => StatusCode::CONFLICT,
        }
    }

    pub fn code(&self) -> Option<WyrmErrorCode> {
        match self {
            Self::AdminRequired => Some(WyrmErrorCode::AdminRequired),
            Self::CannotDeleteSelf => Some(WyrmErrorCode::CannotDeleteSelf),
            Self::CsrfCheckFailed => Some(WyrmErrorCode::CsrfCheckFailed),
            Self::InvalidCredentials => Some(WyrmErrorCode::InvalidCredentials),
            Self::InvalidSetupToken => Some(WyrmErrorCode::InvalidSetupToken),
            Self::RecentSignInRequired => Some(WyrmErrorCode::RecentSignInRequired),
            Self::RegistrationClosed => Some(WyrmErrorCode::RegistrationClosed),
            Self::SignInRequired => Some(WyrmErrorCode::SignInRequired),
            Self::UsernameTaken => Some(WyrmErrorCode::UsernameTaken),
            _ => None,
        }
    }
}

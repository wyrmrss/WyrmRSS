use crate::error::WyrmErrorCode;
use actix_web::http::StatusCode;

#[derive(thiserror::Error, Debug)]
pub enum OpmlError {
    #[error("xml deserialize error: {0}")]
    Deserialize(quick_xml::de::DeError),
    #[error("xml serialize error: {0}")]
    Serialize(quick_xml::se::SeError),
}

impl OpmlError {
    pub fn status(&self) -> StatusCode {
        match self {
            Self::Deserialize(_) => StatusCode::BAD_REQUEST,
            Self::Serialize(_) => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }

    pub fn code(&self) -> Option<WyrmErrorCode> {
        match self {
            Self::Deserialize(_) => Some(WyrmErrorCode::InvalidOpml),
            _ => None,
        }
    }
}

use actix_web::HttpResponse;

/// Placeholder until authentication is in. Answers every request as unauthenticated.
pub async fn handle() -> HttpResponse {
    HttpResponse::Ok()
        .content_type("application/json")
        .body(r#"{"api_version":3,"auth":0}"#)
}

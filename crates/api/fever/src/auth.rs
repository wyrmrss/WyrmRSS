use api_utils::context::WyrmContext;
use database::models::local_user::LocalUser;
use wyrm_auth::fever;
use wyrm_utils::{error::AuthError, result::WyrmResult};

/// The user the api_key belongs to, or None if it matches no one.
/// Fails with `AuthMethodDisabled` (404) while Fever is off.
pub async fn authenticate(ctx: &WyrmContext, api_key: &str) -> WyrmResult<Option<LocalUser>> {
    if !ctx.local_instance.read()?.fever_enabled {
        return Err(AuthError::AuthMethodDisabled("fever".into()).into());
    }

    let hash = fever::api_key_hash(api_key);

    LocalUser::get_by_fever_api_key_hash(&ctx.db_pool, &hash).await
}

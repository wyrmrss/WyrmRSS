use api_utils::context::WyrmContext;
use database::{models::post::Post, newtypes::UserId};
use wyrm_utils::result::WyrmResult;

use crate::{response::FeverResponse, utils::join_ids};

pub async fn handle(
    ctx: &WyrmContext,
    user_id: UserId,
    response: &mut FeverResponse,
) -> WyrmResult<()> {
    let ids = Post::unread_ids_for_user(&ctx.db_pool, user_id).await?;

    response.unread_item_ids = Some(join_ids(&ids));
    Ok(())
}

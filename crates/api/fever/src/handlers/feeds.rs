use api_utils::context::WyrmContext;
use database::{models::feed::Feed, newtypes::UserId};
use wyrm_utils::result::WyrmResult;

use crate::{objects::feed::FeverFeed, response::FeverResponse};

pub async fn handle(
    ctx: &WyrmContext,
    user_id: UserId,
    response: &mut FeverResponse,
) -> WyrmResult<()> {
    let feeds = Feed::get_all_for_user(&ctx.db_pool, user_id).await?;
    response.feeds = Some(feeds.into_iter().map(FeverFeed::from).collect());
    Ok(())
}

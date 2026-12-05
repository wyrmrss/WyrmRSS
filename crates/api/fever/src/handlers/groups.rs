use api_utils::context::WyrmContext;
use database::{models::folder::Folder, newtypes::UserId};
use wyrm_utils::result::WyrmResult;

use crate::{objects::group::FeverGroup, response::FeverResponse};

pub async fn handle(
    ctx: &WyrmContext,
    user_id: UserId,
    response: &mut FeverResponse,
) -> WyrmResult<()> {
    let folders = Folder::get_all(&ctx.db_pool, user_id).await?;
    response.groups = Some(folders.into_iter().map(FeverGroup::from).collect());
    Ok(())
}

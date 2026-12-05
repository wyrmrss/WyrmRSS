//! Queries for the Fever API, named after the Fever response keys.

use crate::{
    DatabasePool,
    models::{
        feed::{DisplayMode, Feed},
        post::Post,
    },
    newtypes::{PostId, UserId},
    schema::{feeds, posts},
};
use chrono::{DateTime, Utc};
use diesel::prelude::*;
use diesel_async::RunQueryDsl;
use wyrm_utils::{error::WyrmError, result::WyrmResult};

/// Fever API: `last_refreshed_on_time`
/// The newest successful fetch across the user's feeds, or None if none was fetched yet.
pub async fn last_refreshed_on_time(
    pool: &DatabasePool,
    user_id: UserId,
) -> WyrmResult<Option<DateTime<Utc>>> {
    let mut conn = pool.get().await?;
    let newest = Feed::owned(user_id)
        .filter(feeds::last_fetched_at.is_not_null())
        .select(feeds::last_fetched_at)
        .order(feeds::last_fetched_at.desc())
        .first::<Option<DateTime<Utc>>>(&mut conn)
        .await
        .optional()
        .map_err(WyrmError::from)?;
    Ok(newest.flatten())
}

/// Fever API: `feeds` and `feeds_groups`
/// The user's feeds minus Radar feeds. Fever clients have no Radar section,
/// so those feeds would mix in with the regular ones as noise.
pub async fn feeds(pool: &DatabasePool, user_id: UserId) -> WyrmResult<Vec<Feed>> {
    let mut conn = pool.get().await?;
    Feed::owned(user_id)
        .filter(feeds::display_mode.ne(DisplayMode::Radar))
        .select(Feed::as_select())
        .load(&mut conn)
        .await
        .map_err(WyrmError::from)
}

/// Fever API: `unread_item_ids`
/// IDs of the user's unread posts, excluding Radar feeds (they don't track read state).
pub async fn unread_item_ids(pool: &DatabasePool, user_id: UserId) -> WyrmResult<Vec<PostId>> {
    let mut conn = pool.get().await?;
    Post::owned(user_id)
        .filter(posts::is_read.eq(false))
        .filter(
            posts::feed_id.eq_any(
                feeds::table
                    .filter(feeds::display_mode.ne(DisplayMode::Radar))
                    .select(feeds::id),
            ),
        )
        .select(posts::id)
        .load(&mut conn)
        .await
        .map_err(WyrmError::from)
}

/// Fever API: `saved_item_ids`
/// IDs of the user's Read Later posts, from all display modes.
pub async fn saved_item_ids(pool: &DatabasePool, user_id: UserId) -> WyrmResult<Vec<PostId>> {
    let mut conn = pool.get().await?;
    Post::owned(user_id)
        .filter(posts::bookmarked.eq(true))
        .select(posts::id)
        .load(&mut conn)
        .await
        .map_err(WyrmError::from)
}

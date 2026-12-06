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

/// Fever returns at most this many items per `items` request.
const ITEMS_PAGE_SIZE: i64 = 50;

/// Which page of posts [`items`] returns.
pub enum FeverItemsFilter {
    /// Posts after this ID, oldest first. 0 starts at the oldest post.
    SinceId(PostId),
    /// Posts before this ID, newest first. `None` starts at the newest post.
    MaxId(Option<PostId>),
    /// These posts, Radar included, so bookmarked Radar posts can be fetched.
    WithIds(Vec<PostId>),
}

/// IDs of all feeds that aren't in Radar mode.
#[diesel::dsl::auto_type(no_type_alias)]
fn non_radar_feed_ids() -> _ {
    let radar: DisplayMode = DisplayMode::Radar;
    feeds::table
        .filter(feeds::display_mode.ne(radar))
        .select(feeds::id)
}

/// Fever API: `items`
/// One page of the user's posts, Radar feeds excluded except through `WithIds`.
pub async fn items(
    pool: &DatabasePool,
    user_id: UserId,
    filter: FeverItemsFilter,
) -> WyrmResult<Vec<Post>> {
    let mut conn = pool.get().await?;
    let query = Post::owned(user_id)
        .select(Post::as_select())
        .limit(ITEMS_PAGE_SIZE)
        .into_boxed();

    let query = match filter {
        FeverItemsFilter::SinceId(since_id) => query
            .filter(posts::feed_id.eq_any(non_radar_feed_ids()))
            .filter(posts::id.gt(since_id))
            .order(posts::id.asc()),
        FeverItemsFilter::MaxId(max_id) => {
            let query = query
                .filter(posts::feed_id.eq_any(non_radar_feed_ids()))
                .order(posts::id.desc());
            match max_id {
                Some(max_id) => query.filter(posts::id.lt(max_id)),
                None => query,
            }
        }
        FeverItemsFilter::WithIds(ids) => {
            query.filter(posts::id.eq_any(ids)).order(posts::id.asc())
        }
    };

    query.load(&mut conn).await.map_err(WyrmError::from)
}

/// Fever API: `total_items`
/// How many posts the user has outside Radar feeds.
pub async fn total_items(pool: &DatabasePool, user_id: UserId) -> WyrmResult<i64> {
    let mut conn = pool.get().await?;
    Post::owned(user_id)
        .filter(posts::feed_id.eq_any(non_radar_feed_ids()))
        .count()
        .get_result(&mut conn)
        .await
        .map_err(WyrmError::from)
}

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
        .filter(posts::feed_id.eq_any(non_radar_feed_ids()))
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

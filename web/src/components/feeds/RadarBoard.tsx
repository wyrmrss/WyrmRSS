import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { FeedAvatar } from "./FeedAvatar";
import { useFeeds } from "../../hooks/useFeeds";
import { usePosts } from "../../hooks/usePosts";
import { useUnreadOnly } from "../../hooks/useUnreadOnly";
import { plainTextSnippet } from "../../utils/radar";
import { CONTENT } from "../../utils/constants";
import type { FeedView } from "../../types/FeedView";

// One card per featured Radar feed. A card's snippet reuses the same
// per-feed post query (and cache key) PostList uses for /feeds/:feedId
// -- unread_only mirrors PostList's own translation of the toggle -- so if
// you've visited that feed recently it renders from cache instead of
// refetching.
function RadarCard({ feed }: { feed: FeedView }) {
  const { t } = useTranslation();
  const { unreadOnly } = useUnreadOnly();
  const { data } = usePosts({
    feed_id: feed.id,
    unread_only: unreadOnly ? undefined : false,
  });
  const latest = data?.pages[0]?.items[0];

  return (
    <Link to={`/feeds/${feed.id}`} className="radar-card">
      <div className="radar-card-head">
        <FeedAvatar
          feed={{ id: feed.id, name: feed.title, hasIcon: feed.has_icon }}
          iconClassName="radar-card-icon"
          initialsClassName="radar-card-avatar"
        />
        <span className="radar-card-title">{feed.title}</span>
        <span className="radar-card-count">
          {feed.unread_count > 999
            ? t("page.radar.card.new_count_capped", { max: 999 })
            : t("page.radar.card.new_count", { count: feed.unread_count })}
        </span>
      </div>
      {latest && (
        <p className="radar-card-snippet">
          <strong>{latest.title ?? t("page.radar.card.untitled")}</strong>
          {latest.description && ` — ${plainTextSnippet(latest.description)}`}
        </p>
      )}
    </Link>
  );
}

// Compact row for everything past the featured tier: icon, title, count.
function RadarRow({ feed }: { feed: FeedView }) {
  return (
    <Link to={`/feeds/${feed.id}`} className="radar-row">
      <FeedAvatar
        feed={{ id: feed.id, name: feed.title, hasIcon: feed.has_icon }}
        iconClassName="radar-row-icon"
        initialsClassName="radar-row-avatar"
      />
      <span className="radar-row-title">{feed.title}</span>
      <span className="radar-row-count">{feed.unread_count > 999 ? "999+" : feed.unread_count}</span>
    </Link>
  );
}

export function RadarBoard() {
  const { t } = useTranslation();
  const { data: feeds, isLoading } = useFeeds();

  const cards = (feeds ?? [])
    .filter((f) => f.display_mode === "radar")
    .sort((a, b) => b.unread_count - a.unread_count || a.title.localeCompare(b.title));

  // cards is sorted by unread desc, and the threshold is monotone over that
  // order, so qualifying feeds are always a prefix -- rest is just whatever
  // wasn't featured.
  const qualifying = cards.filter((f) => f.unread_count >= CONTENT.radarFeaturedMinUnread);
  const featured = qualifying.slice(0, CONTENT.radarFeaturedMaxCards);
  const rest = cards.slice(featured.length);

  return (
    <div className="pane pane-radar">
      <div className="radar-header">
        <span>{t("page.radar.title")}</span>
      </div>
      {isLoading && <div className="pane-empty">{t("common.loading")}</div>}
      {!isLoading && cards.length === 0 && (
        <div className="pane-empty">{t("page.radar.empty")}</div>
      )}
      {featured.length > 0 && (
        <>
          {rest.length > 0 && <div className="radar-section-label">{t("page.radar.featured")}</div>}
          <div className="radar-grid">
            {featured.map((feed) => (
              <RadarCard key={feed.id} feed={feed} />
            ))}
          </div>
        </>
      )}
      {rest.length > 0 && (
        <>
          {featured.length > 0 && <div className="radar-section-label">{t("page.radar.everything_else")}</div>}
          <div className="radar-list">
            {rest.map((feed) => (
              <RadarRow key={feed.id} feed={feed} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

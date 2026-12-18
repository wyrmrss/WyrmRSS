import { useTranslation } from "react-i18next";
import { useLocation, useParams } from "react-router";
import { useFeeds } from "./useFeeds";
import type { FeedMeta } from "../components/posts/PostItem";

/**
 * Title for the phone top bar: the open feed's name, or the section's. The
 * subtitle is the unread count where read state is tracked.
 */
export function useScreenTitle(): { title: string; subtitle?: string; feed?: FeedMeta } {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { feedId } = useParams();
  const { data: feeds = [] } = useFeeds();

  function unread(count: number): string {
    if (count === 0) return t("post.unread.all_caught_up");
    if (count > 999) return t("post.unread.capped");
    return t("post.unread.count", { count });
  }

  if (feedId) {
    const feed = feeds.find((f) => String(f.id) === feedId);
    // Radar feeds don't track read state.
    const tracked = feed && feed.display_mode !== "radar";
    return {
      title: feed?.title ?? t("page.feed.title"),
      subtitle: tracked ? unread(feed.unread_count) : undefined,
      feed: feed && { id: feed.id, name: feed.title, hasIcon: feed.has_icon },
    };
  }

  if (pathname.startsWith("/subscribe")) return { title: t("page.subscribe.title") };
  if (pathname.startsWith("/read-later")) return { title: t("page.read_later.title") };
  if (pathname.startsWith("/archive")) return { title: t("page.archive.title") };
  if (pathname.startsWith("/radar")) return { title: t("page.radar.title") };
  if (pathname.startsWith("/feeds")) return { title: t("page.feeds.title") };
  if (pathname.startsWith("/settings")) return { title: t("page.settings.title") };

  // Home only shows river feeds' posts, so only those count.
  const riverUnread = feeds
    .filter((f) => f.display_mode === "river")
    .reduce((sum, f) => sum + f.unread_count, 0);
  return { title: t("page.home.title"), subtitle: unread(riverUnread) };
}

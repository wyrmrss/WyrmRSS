import { memo, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { isTauri } from "@tauri-apps/api/core";
import { HiMail, HiMailOpen } from "react-icons/hi";
import { TbArchive, TbArchiveOff, TbArrowUpRight, TbBookmark, TbBookmarkFilled } from "react-icons/tb";
import type { Post } from "../../types/Post";
import type { FeedId } from "../../types/FeedId";
import { useArchivePost, useUnarchivePost, useSetPostRead, useSetPostBookmarked } from "../../hooks/usePostMutations";
import { useSettings } from "../../hooks/useSettings";
import { FeedAvatar } from "../feeds/FeedAvatar";
import { useTheme } from "../../hooks/useTheme";
import { plainTextSnippet } from "../../utils/radar";
import { CONTENT } from "../../utils/constants";
import { formatLastFetched } from "../../utils/utils";
import { marksReadOnOpen } from "../../utils/readMode";
import { PostThumbnail } from "./PostThumbnail";

export interface FeedMeta {
  id: FeedId;
  name: string;
  hasIcon: boolean;
}

interface Props {
  post: Post;
  to: string;
  active: boolean;
  feed?: FeedMeta;
  /** Show the feed's name and list-mode icon; off in single-feed views. */
  showFeed?: boolean;
}

export const PostItem = memo(function PostItem({ post, to, active, feed, showFeed = true }: Props) {
  // Also re-renders the date when the language changes, despite memo.
  const { t } = useTranslation();
  const { mutate: setRead } = useSetPostRead();
  const { mutate: setBookmarked } = useSetPostBookmarked();
  const { mutate: archivePost } = useArchivePost();
  const { mutate: unarchivePost } = useUnarchivePost();
  const { data: settings } = useSettings();
  const { density, snippetLines, hideThumbnails } = useTheme();
  const card = density === "card";
  const showThumbnail = card && !hideThumbnails;
  const showSnippet = card && snippetLines > 0;
  const snippet = useMemo(() => {
    const html = post.description ?? post.content;
    return showSnippet && html ? plainTextSnippet(html, CONTENT.cardSnippetLength) : "";
  }, [showSnippet, post.description, post.content]);
  const readMode = settings?.read_mode;
  // No read state styling when read tracking is off.
  const isRead = readMode !== "disabled" && post.is_read;

  function handleReadToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setRead({ id: post.id, isRead: !post.is_read });
  }

  function handleBookmarkToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setBookmarked({ id: post.id, bookmarked: !post.bookmarked });
  }

  function handleOpenOriginal(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!post.url) return;
    // The row is already a link, so open through a detached anchor. Desktop
    // drops target="_blank" so its navigation hook opens the system browser.
    const link = document.createElement("a");
    link.href = post.url;
    if (!isTauri()) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    link.click();
    if (!post.is_read && marksReadOnOpen(readMode)) {
      setRead({ id: post.id, isRead: true });
    }
  }

  function handleArchiveToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (post.is_archived) {
      unarchivePost(post.id);
    } else {
      archivePost(post.id);
    }
  }

  const mailIcon = post.is_read ? <HiMailOpen /> : <HiMail />;
  const readLabel = post.is_read ? t("post.row.mark_as_unread") : t("post.row.mark_as_read");

  const archiveIcon = post.is_archived ? <TbArchiveOff /> : <TbArchive />;
  const archiveLabel = post.is_archived ? t("post.row.unarchive") : t("post.row.archive");

  const bookmarkIcon = post.bookmarked ? <TbBookmarkFilled /> : <TbBookmark />;
  const bookmarkLabel = post.bookmarked
    ? t("post.row.remove_from_read_later")
    : t("post.row.read_later");

  const title = <span className="post-item-title">{post.title ?? t("post.row.untitled")}</span>;

  const actions = (
    <span className="post-item-actions">
      {readMode !== "disabled" && (
        <button
          className="post-item-read"
          onClick={handleReadToggle}
          aria-label={readLabel}
          title={readLabel}
        >
          {mailIcon}
        </button>
      )}
      {post.url && (
        <button
          className="post-item-original"
          onClick={handleOpenOriginal}
          aria-label={t("post.row.open_original")}
          title={t("post.row.open_original")}
        >
          <TbArrowUpRight />
        </button>
      )}
      <button
        className={`post-item-archive${post.is_archived ? " archived" : ""}`}
        onClick={handleArchiveToggle}
        aria-label={archiveLabel}
        title={archiveLabel}
      >
        {archiveIcon}
      </button>
      <button
        className={`post-item-bookmark${post.bookmarked ? " bookmarked" : ""}`}
        onClick={handleBookmarkToggle}
        aria-label={bookmarkLabel}
        title={bookmarkLabel}
      >
        {bookmarkIcon}
      </button>
    </span>
  );

  const feedBadge = feed && (
    <FeedAvatar feed={feed} iconClassName="post-item-icon" initialsClassName="post-item-feed" />
  );

  return (
    <Link
      to={to}
      className={`post-item${card ? " post-item--card" : ""}${card && hideThumbnails ? " post-item--no-thumb" : ""}${active ? " active" : ""}${isRead ? " read" : ""}`}
    >
      {showThumbnail ? (
        <PostThumbnail
          key={post.thumbnail_url}
          url={post.thumbnail_url}
          fallback={feedBadge}
        />
      ) : (
        showFeed && feedBadge
      )}
      {card ? (
        <span className="post-item-main">
          {title}
          <span className="post-item-meta">
            {feed && showFeed && (
              <>
                <span className="post-item-feed-name">{feed.name}</span>
                {" · "}
              </>
            )}
            {formatLastFetched(post.published_at)}
          </span>
          {snippet && <span className="post-item-snippet">{snippet}</span>}
        </span>
      ) : (
        title
      )}
      {actions}
    </Link>
  );
});

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { TbChecks, TbPencil, TbPlayerPause, TbPlayerPlay, TbX } from "react-icons/tb";
import { useDeleteFeed, useSetFeedPaused } from "../../hooks/useFeeds";
import { useMarkRead } from "../../hooks/usePostMutations";
import { useIntegrationPaused } from "../../hooks/useSettings";
import type { FeedView } from "../../types/FeedView";
import { EditFeedForm } from "./EditFeedForm";
import { RowMenu } from "../common/RowMenu";

interface Props {
  feed: FeedView;
  active: boolean;
}

export function FeedItem({ feed, active }: Props) {
  const { t } = useTranslation();
  const deleteFeed = useDeleteFeed();
  const setPaused = useSetFeedPaused();
  const markRead = useMarkRead();
  const pausedBy = useIntegrationPaused(feed.url);
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <EditFeedForm feed={feed} onClose={() => setEditing(false)} />;
  }

  function pauseLabel(): string {
    if (pausedBy) return t("feed.row.paused_by_integration", { integration: pausedBy });
    if (feed.is_paused) return t("feed.row.resume");
    return t("feed.row.pause");
  }

  return (
    <Link
      to={`/feeds/${feed.id}`}
      className={`feed-item${active ? " active" : ""}${feed.is_paused || pausedBy ? " paused" : ""}`}
    >
      <span className="feed-item-title">{feed.title}</span>
      <RowMenu
        label={t("feed.row.actions", { title: feed.title })}
        items={[
          {
            icon: feed.is_paused || pausedBy ? <TbPlayerPlay /> : <TbPlayerPause />,
            label: pauseLabel(),
            disabled: pausedBy !== null,
            onSelect: () => setPaused.mutate({ id: feed.id, paused: !feed.is_paused }),
          },
          {
            icon: <TbChecks />,
            label: t("feed.row.mark_as_read"),
            onSelect: () => markRead.mutate({ feed: feed.id }),
          },
          {
            icon: <TbPencil />,
            label: t("common.edit"),
            onSelect: () => setEditing(true),
          },
          {
            icon: <TbX />,
            label: t("feed.row.remove"),
            confirmLabel: t("feed.row.confirm_remove"),
            danger: true,
            onSelect: () => deleteFeed.mutate(feed.id),
          },
        ]}
      />
      {feed.display_mode !== "radar" && feed.unread_count > 0 && (
        <span
          className="feed-item-unread"
          title={t("feed.row.unread_count", { count: feed.unread_count })}
        >
          {feed.unread_count > 999 ? "999+" : feed.unread_count}
        </span>
      )}
    </Link>
  );
}

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TbChecks,
  TbChevronDown,
  TbChevronRight,
  TbEdit,
  TbEye,
  TbEyeOff,
  TbFolder,
  TbFolderOpen,
} from "react-icons/tb";
import { useFeeds } from "../../hooks/useFeeds";
import { useHideCaughtUp } from "../../hooks/useHideCaughtUp";
import { useFolders, useUpdateFolder } from "../../hooks/useFolders";
import { useMarkRead } from "../../hooks/usePostMutations";
import { FeedItem } from "./FeedItem";
import { RowMenu } from "../common/RowMenu";
import { Link, useParams } from "react-router";
import { AddFeedForm } from "./AddFeedForm";
import { FolderForm } from "../folders/FolderForm";
import { errorMessage } from "../../utils/error";
import type { FolderId } from "../../types/FolderId";
import type { FeedView } from "../../types/FeedView";

export function FeedList() {
  const { t } = useTranslation();
  const { feedId, folderId } = useParams();
  const { data: feeds, isLoading } = useFeeds();
  const { data: folders } = useFolders();

  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const { hideCaughtUp, setHideCaughtUp } = useHideCaughtUp();
  // Folders default to collapsed; expansion is session-only by design.
  const [expanded, setExpanded] = useState<Set<FolderId>>(new Set());
  // At most one folder renames at a time, so one shared mutation is enough.
  const [renaming, setRenaming] = useState<FolderId | null>(null);
  const update = useUpdateFolder();
  const markRead = useMarkRead();

  // Opens the active feed's folder whenever the active feed changes (e.g.
  // clicking the feed name in PostReader), so it can still be collapsed by hand.
  const activeFolderId = feeds?.find((f) => String(f.id) === feedId)?.folder_id;
  const [revealedFeedId, setRevealedFeedId] = useState<string | undefined>();
  if (feeds && feedId !== revealedFeedId) {
    setRevealedFeedId(feedId);
    if (activeFolderId !== undefined) setExpanded((prev) => new Set(prev).add(activeFolderId));
  }

  // Toggle the folder expansion (e.g. folder left click)
  function toggleExpanded(id: FolderId) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const searching = search.trim() !== "";

  // Radar feeds count as caught up: the sidebar never shows their unread count.
  // Search and the active feed always show, so neither vanishes.
  function shouldHideCaughtUpFeed(f: FeedView): boolean {
    return (
      hideCaughtUp &&
      !searching &&
      (f.display_mode === "radar" || f.unread_count === 0) &&
      String(f.id) !== feedId
    );
  }

  const filtered = (feeds ?? []).filter(
    (f) =>
      f.title.toLowerCase().includes(search.toLowerCase()) && !shouldHideCaughtUpFeed(f)
  );

  const standalone = filtered.filter((f) => f.folder_id === undefined);

  // Folder groups in name order; groups whose feeds are all filtered out are
  // hidden. Unread sums cover the full membership, not just search matches.
  const groups = (folders ?? [])
    .map((folder) => ({
      folder,
      members: filtered.filter((f) => f.folder_id === folder.id),
      // Radar feeds don't surface an unread count anywhere in the sidebar.
      unread: (feeds ?? [])
        .filter((f) => f.folder_id === folder.id && f.display_mode !== "radar")
        .reduce((sum, f) => sum + f.unread_count, 0),
    }))
    .filter((g) => g.members.length > 0 || folderId === String(g.folder.id))
    .sort((a, b) => a.folder.name.localeCompare(b.folder.name));

  const renderFeed = (f: (typeof filtered)[number]) => (
    <FeedItem key={f.id} feed={f} active={feedId === String(f.id)} />
  );

  function emptyMessage(): string {
    if (searching) return t("search.feeds.no_match");
    if (hideCaughtUp && feeds?.length) return t("feed.list.all_caught_up");
    return t("feed.list.empty");
  }

  return (
    <>
      <div className="sidebar-feeds-header">
        <span>{t("feed.list.title")}</span>
        <input
          className="sidebar-feeds-search"
          placeholder={t("search.feeds.placeholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className="sidebar-feeds-filter"
          aria-pressed={hideCaughtUp}
          onClick={() => setHideCaughtUp(!hideCaughtUp)}
          title={hideCaughtUp ? t("feed.list.show_all") : t("feed.list.hide_caught_up")}
        >
          {hideCaughtUp ? <TbEyeOff /> : <TbEye />}
        </button>
      </div>

      <div className="sidebar-feeds-scroll">
        {isLoading && <div className="pane-empty">{t("common.loading")}</div>}
        {standalone.map(renderFeed)}
        {groups.map(({ folder, members, unread }) => {
          // While searching, groups with matches stay open so results show.
          const isOpen = searching || expanded.has(folder.id);
          return (
            <div key={folder.id} className="folder-group">
              <div
                className={`folder-group-header${folderId === String(folder.id) ? " active" : ""}`}
              >
                <button
                  className="folder-group-chevron"
                  onClick={() => toggleExpanded(folder.id)}
                  aria-expanded={isOpen}
                  aria-label={
                    isOpen
                      ? t("folder.row.collapse", { name: folder.name })
                      : t("folder.row.expand", { name: folder.name })
                  }
                  title={
                    isOpen
                      ? t("folder.row.collapse", { name: folder.name })
                      : t("folder.row.expand", { name: folder.name })
                  }
                >
                  {isOpen ? <TbChevronDown /> : <TbChevronRight />}
                </button>
                <Link to={`/folders/${folder.id}`} className="folder-group-toggle">
                  {isOpen ? <TbFolderOpen /> : <TbFolder />}
                  <span className="folder-group-name">{folder.name}</span>
                  {unread > 0 && (
                    <span
                      className="folder-group-unread"
                      title={t("folder.row.unread_count", { count: unread })}
                    >
                      {unread > 999 ? "999+" : unread}
                    </span>
                  )}
                </Link>
                <RowMenu
                  label={t("folder.row.actions", { name: folder.name })}
                  items={[
                    {
                      icon: <TbChecks />,
                      label: t("folder.row.mark_as_read"),
                      onSelect: () => markRead.mutate({ folder: folder.id }),
                    },
                    {
                      icon: <TbEdit />,
                      label: t("folder.row.rename"),
                      onSelect: () => {
                        // Clear any error left over from a previous rename attempt.
                        update.reset();
                        setRenaming((id) => (id === folder.id ? null : folder.id));
                      },
                    },
                  ]}
                />
              </div>
              {renaming === folder.id && (
                <div className="folder-group-rename">
                  <FolderForm
                    initial={folder.name}
                    submitLabel={t("common.save")}
                    pendingLabel={t("common.saving")}
                    isPending={update.isPending}
                    error={update.isError ? errorMessage(update.error) : undefined}
                    onSubmit={(name) =>
                      update.mutate(
                        { id: folder.id, body: { name } },
                        { onSuccess: () => setRenaming(null) }
                      )
                    }
                    onCancel={() => setRenaming(null)}
                  />
                </div>
              )}
              {isOpen && <div className="folder-group-items">{members.map(renderFeed)}</div>}
            </div>
          );
        })}
        {filtered.length === 0 && !isLoading && (
          <div className="pane-empty">{emptyMessage()}</div>
        )}
      </div>

      {showAdd ? (
        <AddFeedForm onClose={() => setShowAdd(false)} />
      ) : (
        <button className="add-feed-btn" onClick={() => setShowAdd(true)}>
          + {t("feed.list.add_feed")}
        </button>
      )}

    </>);
}

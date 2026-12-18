import { useState } from "react";
import { useTranslation } from "react-i18next";
import { formatLocale } from "../../i18n";
import { TbEdit, TbPlayerPause, TbPlayerPlay, TbPlus, TbTrash } from "react-icons/tb";
import { useDeleteFeed, useFeeds, useSetFeedPaused } from "../../hooks/useFeeds";
import { useFolders } from "../../hooks/useFolders";
import { useIntegrationPaused } from "../../hooks/useSettings";
import { AddFeedForm } from "../feeds/AddFeedForm";
import { EditFeedForm } from "../feeds/EditFeedForm";
import type { Feed } from "../../types/Feed";
import { FeedFetchStatus } from "./FeedFetchStatus";

function formatMinutes(minutes: number, language: string): string {
  return new Intl.NumberFormat(language, { style: "unit", unit: "minute", unitDisplay: "narrow" }).format(minutes);
}

function FeedRow({ feed, folderName }: { feed: Feed; folderName?: string }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const { mutate: deleteFeed } = useDeleteFeed();
  const setPaused = useSetFeedPaused();
  const pausedBy = useIntegrationPaused(feed.url);

  return (
    <>
      <div className={`settings-table-row${editing ? " editing" : ""}${feed.is_paused || pausedBy ? " paused" : ""}`}>
        <span className="settings-table-title">{feed.title}</span>
        <span className="settings-table-url" title={feed.url}>{feed.url}</span>
        <span className="settings-table-meta settings-table-ttl">{formatMinutes(feed.ttl, formatLocale())}</span>
        <span className="settings-table-badge">
          {folderName && <span className="feed-item-folder">{folderName}</span>}
        </span>
        <span className="settings-table-meta">{t(`feed.display_mode.${feed.display_mode}.label`)}</span>
        <FeedFetchStatus feed={feed} />
        <div className="settings-table-actions">
          <button
            className="settings-table-btn"
            onClick={() => setPaused.mutate({ id: feed.id, paused: !feed.is_paused })}
            disabled={pausedBy !== null}
            title={
              pausedBy
                ? t("settings.feeds.paused_by_integration", { integration: pausedBy })
                : feed.is_paused ? t("settings.feeds.resume") : t("settings.feeds.pause")
            }
          >
            {feed.is_paused || pausedBy ? <TbPlayerPlay /> : <TbPlayerPause />}
          </button>
          <button
            className={`settings-table-btn${editing ? " active" : ""}`}
            onClick={() => setEditing((e) => !e)}
            title={t("common.edit")}
          >
            <TbEdit />
          </button>
          <button
            className="settings-table-btn settings-table-btn-delete"
            onClick={() => deleteFeed(feed.id)}
            title={t("common.delete")}
          >
            <TbTrash />
          </button>
        </div>
      </div>
      {editing && (
        <div className="settings-table-edit">
          <EditFeedForm feed={feed} onClose={() => setEditing(false)} />
        </div>
      )}
    </>
  );
}

export function Feeds() {
  const { t } = useTranslation();
  const { data: feeds, isLoading } = useFeeds();
  const { data: folders } = useFolders();
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);

  if (isLoading) return <div className="pane-empty">{t("common.loading")}</div>;

  const folderNames = new Map((folders ?? []).map((f) => [f.id, f.name]));

  const filtered = (feeds ?? [])
    .filter((f) => f.title.toLowerCase().includes(search.toLowerCase()))
    // Most recently fetched first; never-fetched feeds sink to the bottom
    .sort((a, b) => {
      if (!a.last_fetched_at && !b.last_fetched_at) return 0;
      if (!a.last_fetched_at) return 1;
      if (!b.last_fetched_at) return -1;
      return new Date(b.last_fetched_at).getTime() - new Date(a.last_fetched_at).getTime();
    });

  return (
    <div className="settings-table-wrap">
      <div className="settings-table-toolbar">
        <input
          className="settings-table-search"
          placeholder={t("search.feeds.placeholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className={`btn ${adding ? "btn-ghost" : "btn-primary"} settings-table-add-btn`}
          onClick={() => setAdding((a) => !a)}
        >
          <TbPlus /> {adding ? t("common.cancel") : t("settings.feeds.add_feed")}
        </button>
      </div>
      {adding && (
        <div className="settings-table-edit">
          <AddFeedForm onClose={() => setAdding(false)} />
        </div>
      )}
      {!feeds?.length
        ? <div className="settings-empty">{t("settings.feeds.empty")}</div>
        : <div className="settings-table feeds-table">
          <div className="settings-table-header">
            <span className="settings-table-title">{t("settings.feeds.columns.title")}</span>
            <span className="settings-table-url">{t("settings.feeds.columns.url")}</span>
            <span className="settings-table-meta">TTL</span>
            <span className="settings-table-badge">{t("settings.feeds.columns.folder")}</span>
            <span className="settings-table-meta">{t("settings.feeds.columns.display_mode")}</span>
            <span className="settings-table-meta">{t("settings.feeds.columns.last_fetched")}</span>
            <span className="settings-table-actions" />
          </div>
          {filtered.map((feed) => (
            <FeedRow
              key={feed.id}
              feed={feed}
              folderName={feed.folder_id !== undefined ? folderNames.get(feed.folder_id) : undefined}
            />
          ))}
          {filtered.length === 0 && (
            <div className="pane-empty">{t("search.feeds.no_match")}</div>
          )}
        </div>
      }
    </div>
  );
}

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { useUpdateFeed } from "../../hooks/useFeeds";
import { useFolders } from "../../hooks/useFolders";
import { useIntegrationPaused } from "../../hooks/useSettings";
import { useFeedWebhooks, webhookKeys } from "../../hooks/useWebhooks";
import { attachWebhook, detachWebhook } from "../../api/webhooks";
import type { Feed } from "../../types/Feed";
import type { WebhookId } from "../../types/WebhookId";
import { FeedWebhooks } from "../webhooks/FeedWebhooks";
import { FolderCombobox } from "../folders/FolderCombobox";
import { DisplayModeSelect } from "./DisplayModeSelect";
import { ToggleOption } from "../common/ToggleOption";
import type { DisplayMode } from "../../types/DisplayMode";
import { IS_TOUCH } from "../../utils/utils";
import { errorMessage } from "../../utils/error";

interface Props {
  feed: Feed;
  onClose: () => void;
}

export function EditFeedForm({ feed, onClose }: Props) {
  const { t } = useTranslation();
  const [title, setTitle] = useState(feed.title);
  const [url, setUrl] = useState(feed.url);
  const [ttl, setTtl] = useState(String(feed.ttl));
  const [urlFilters, setUrlFilters] = useState<string[]>(
    feed.filters.filter((f): f is string => f !== null)
  );
  const [paused, setPaused] = useState(feed.is_paused);
  const pausedBy = useIntegrationPaused(url);
  const [displayMode, setDisplayMode] = useState<DisplayMode>(feed.display_mode);
  const update = useUpdateFeed();
  const qc = useQueryClient();

  // The feed only carries folder_id; the name comes from the folders query.
  // Seed the input once folders load (setState-during-render pattern).
  const { data: folders } = useFolders();
  const [folder, setFolder] = useState("");
  const [folderSeeded, setFolderSeeded] = useState(false);
  if (folders && !folderSeeded) {
    setFolderSeeded(true);
    const current = folders.find((f) => f.id === feed.folder_id);
    if (current) setFolder(current.name);
  }

  // Webhook assignments are staged locally and only committed on Save (so
  // Cancel discards them). Seed the selection from the feed's current webhooks
  // once they load, using the setState-during-render pattern.
  const { data: attachedWebhooks } = useFeedWebhooks(feed.id);
  const [selectedWebhooks, setSelectedWebhooks] = useState<Set<WebhookId>>(new Set());
  const [seeded, setSeeded] = useState(false);
  if (attachedWebhooks && !seeded) {
    setSeeded(true);
    setSelectedWebhooks(new Set(attachedWebhooks.filter((w) => w.attached).map((w) => w.id)));
  }

  const [saving, setSaving] = useState(false);

  function updateFilter(index: number, value: string) {
    setUrlFilters(urlFilters.map((f, i) => (i === index ? value : f)));
  }

  function removeFilter(index: number) {
    setUrlFilters(urlFilters.filter((_, i) => i !== index));
  }

  function toggleWebhook(id: WebhookId, checked: boolean) {
    setSelectedWebhooks((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      await update.mutateAsync({
        id: feed.id,
        body: {
          title: title.trim() || null,
          url: url.trim() || null,
          ttl: Number(ttl) || null,
          // null = unassign, name = assign. Until folders load we can't tell
          // "cleared" from "not yet seeded", so omit the key (= keep current).
          folder: folderSeeded ? folder.trim() || null : undefined,
          filters: urlFilters.map((f) => f.trim()).filter(Boolean),
          is_paused: paused,
          display_mode: displayMode,
        },
      });

      // Commit only the webhook changes: attach the added, detach the removed.
      const original = new Set((attachedWebhooks ?? []).filter((w) => w.attached).map((w) => w.id));
      const toAttach = [...selectedWebhooks].filter((id) => !original.has(id));
      const toDetach = [...original].filter((id) => !selectedWebhooks.has(id));
      await Promise.all([
        ...toAttach.map((id) => attachWebhook(feed.id, id)),
        ...toDetach.map((id) => detachWebhook(feed.id, id)),
      ]);
      if (toAttach.length || toDetach.length) {
        qc.invalidateQueries({ queryKey: webhookKeys.forFeed(feed.id) });
      }
      onClose();
    } catch {
      setSaving(false);
    }
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("form.feed.title_placeholder")}
        required
        autoFocus={!IS_TOUCH}
      />
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder={t("form.feed.url_placeholder")}
        type="url"
        required
      />
      <input
        value={ttl}
        onChange={(e) => setTtl(e.target.value.replace(/\D/g, ""))}
        placeholder={t("form.feed.refresh_placeholder")}
        type="number"
        min={1}
        required
      />
      <FolderCombobox value={folder} onChange={setFolder} />
      <DisplayModeSelect value={displayMode} onChange={setDisplayMode} />
      <ToggleOption
        checked={paused || pausedBy !== null}
        disabled={pausedBy !== null}
        onChange={setPaused}
        title={
          pausedBy
            ? t("form.feed.paused_by_integration", { integration: pausedBy })
            : t("form.feed.pause_hint")
        }
      >
        {t("form.feed.pause")}
      </ToggleOption>
      <div className="url-filters">
        {urlFilters.map((filter, i) => (
          <div key={i} className="url-filter-row">
            <input
              value={filter}
              onChange={(e) => updateFilter(i, e.target.value)}
              placeholder={t("form.feed.filter_placeholder")}
              title={t("form.feed.filter_hint")}
            />
            <button
              type="button"
              className="btn-remove-filter"
              onClick={() => removeFilter(i)}
              aria-label={t("form.feed.remove_filter")}
              title={t("form.feed.remove_filter")}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setUrlFilters([...urlFilters, ""])}
        >
          {t("form.feed.add_filter")}
        </button>
      </div>
      <div className="feed-webhooks-section">
        <span className="feed-webhooks-label">{t("form.feed.webhooks.label")}</span>
        <FeedWebhooks
          all={attachedWebhooks}
          selected={selectedWebhooks}
          onToggle={toggleWebhook}
        />
      </div>
      {update.isError && <div className="form-error">{errorMessage(update.error)}</div>}
      <div className="entity-form-actions">
        <button
          className="btn btn-primary"
          type="submit"
          disabled={saving}
        >
          {saving ? t("common.saving") : t("common.save")}
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={onClose}
        >
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}

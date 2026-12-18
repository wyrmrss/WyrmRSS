import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useCreateFeed } from "../../hooks/useFeeds";
import { FolderCombobox } from "../folders/FolderCombobox";
import { DisplayModeSelect } from "./DisplayModeSelect";
import type { DisplayMode } from "../../types/DisplayMode";
import type { Feed } from "../../types/Feed";
import { errorMessage } from "../../utils/error";

interface Props {
  onClose: () => void;
  // Set by SubscribePage to open the new feed; other callers just close the form.
  onCreated?: (feed: Feed) => void;
  initialTitle?: string;
  initialUrl?: string;
}

export function AddFeedForm({ onClose, onCreated, initialTitle = "", initialUrl = "" }: Props) {
  const { t } = useTranslation();
  const [title, setTitle] = useState(initialTitle);
  const [url, setUrl] = useState(initialUrl);
  const [ttl, setTtl] = useState("");
  const [folder, setFolder] = useState("");
  const [filters, setFilters] = useState<string[]>([]);
  const [displayMode, setDisplayMode] = useState<DisplayMode>("river");
  const create = useCreateFeed();

  function updateFilter(index: number, value: string) {
    setFilters(filters.map((f, i) => (i === index ? value : f)));
  }

  function removeFilter(index: number) {
    setFilters(filters.filter((_, i) => i !== index));
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    create.mutate(
      {
        title,
        url,
        ttl: ttl === "" ? 60 : Number(ttl),
        folder: folder.trim() || null,
        filters: filters.map((f) => f.trim()).filter(Boolean),
        display_mode: displayMode,
      },
      { onSuccess: (feed) => (onCreated ? onCreated(feed) : onClose()) }
    );
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("form.feed.title_placeholder")}
        required
        autoFocus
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
      />
      <FolderCombobox value={folder} onChange={setFolder} />
      <DisplayModeSelect value={displayMode} onChange={setDisplayMode} />
      <div className="url-filters">
        {filters.map((filter, i) => (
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
          onClick={() => setFilters([...filters, ""])}
        >
          {t("form.feed.add_filter")}
        </button>
      </div>
      {create.isError && <div className="form-error">{errorMessage(create.error)}</div>}
      <div className="entity-form-actions">
        <button
          className="btn btn-primary"
          type="submit"
          disabled={create.isPending}
        >
          {create.isPending ? t("common.adding") : t("common.add")}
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

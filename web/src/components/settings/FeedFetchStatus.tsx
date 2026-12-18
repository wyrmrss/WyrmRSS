import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDismiss } from "../../hooks/useDismiss";
import type { Feed } from "../../types/Feed";
import { formatLastFetched } from "../../utils/utils";

export function FeedFetchStatus({ feed }: { feed: Feed }) {
  const { t } = useTranslation();
  const time = feed.last_fetched_at
    ? formatLastFetched(feed.last_fetched_at)
    : t("settings.feeds.fetch_status.not_fetched");

  if (feed.last_error) {
    return <FeedFetchError title={feed.title} error={feed.last_error} time={time} />;
  }

  const status = feed.last_fetched_at ? "healthy" : "never";
  const label = status === "healthy" ? t("settings.feeds.fetch_status.healthy", { time }) : time;
  return (
    <span className="feed-fetch-status settings-table-meta" aria-label={label} title={label}>
      <span className={`feed-fetch-dot ${status}`} aria-hidden="true" />
      {time}
    </span>
  );
}

/** "Failed" label that toggles a small bubble with the error, anchored below it. */
function FeedFetchError({ title, error, time }: { title: string; error: string; time: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useDismiss(ref, open, () => setOpen(false));
  // A code such as feed.too_large, or text without a key ("HTTP 404") shown as is.
  const message = t(`error.${error}`, { defaultValue: error });

  return (
    <span className="feed-fetch-wrap settings-table-meta" ref={ref}>
      <button
        type="button"
        className="feed-fetch-status feed-fetch-error"
        title={message}
        aria-label={t("settings.feeds.fetch_status.failed_label", { title, error: message, time })}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="feed-fetch-dot error" aria-hidden="true" />
        {t("settings.feeds.fetch_status.failed")}
      </button>
      {open && (
        <span className="feed-fetch-bubble" role="status">
          <b>{t("settings.feeds.fetch_status.error")}</b> {message}
          <br />
          {t("settings.feeds.fetch_status.last_success", { time })}
        </span>
      )}
    </span>
  );
}

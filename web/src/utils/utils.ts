import i18n, { formatLocale } from "../i18n";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(formatLocale(), {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Date and time in the chosen language, e.g. "Dec 5, 2026, 3:00 AM".
export function formatDateTime(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString(formatLocale(), {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Returns a post-list group label: "Today · Jan 1, 2025", "Yesterday · ...", or just the date.
export function getDateLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const formatted = formatDate(iso);
  if (date.toDateString() === today.toDateString()) return `${i18n.t("time.today")} · ${formatted}`;
  if (date.toDateString() === yesterday.toDateString()) return `${i18n.t("time.yesterday")} · ${formatted}`;
  return formatted;
}

// Formats an ISO timestamp as a human-readable relative time (e.g. "2h ago", "Never").
export function formatLastFetched(timestamp: string | undefined): string {
  if (!timestamp) return i18n.t("common.never");
  const relative = new Intl.RelativeTimeFormat(formatLocale(), { style: "narrow" });
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  if (mins < 1) return i18n.t("time.just_now");
  if (mins < 60) return relative.format(-mins, "minute");
  if (hours < 24) return relative.format(-hours, "hour");
  return relative.format(-Math.floor(hours / 24), "day");
}

// Extracts the video ID from youtube.com and youtu.be URLs; returns null for non-YouTube URLs.
export function extractYouTubeId(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname === "www.youtube.com" || u.hostname === "youtube.com") {
      return u.searchParams.get("v");
    }
    if (u.hostname === "youtu.be") {
      return u.pathname.slice(1) || null;
    }
  } catch {
    // not a valid URL
  }
  return null;
}

// Touch screens: no hover, and focusing a field pops up the on-screen keyboard.
export const IS_TOUCH = window.matchMedia("(hover: none)").matches;

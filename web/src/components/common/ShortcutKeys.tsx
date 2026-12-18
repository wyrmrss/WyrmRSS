import { useTranslation } from "react-i18next";

const KEY_SYMBOLS: Record<string, string> = {
  Plus: "+",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
};

/** A stored key as keycaps, e.g. "shift+j" → [Shift] [J]. */
export function ShortcutKeys({ shortcut }: { shortcut: string }) {
  const { t } = useTranslation();

  function keyName(part: string): string {
    if (part === "ctrl") return t("shortcut.key.ctrl");
    if (part === "alt") return t("shortcut.key.alt");
    if (part === "meta") return t("shortcut.key.meta");
    if (part === "shift") return t("shortcut.key.shift");
    if (part === "Escape") return t("shortcut.key.escape");
    if (part === "Space") return t("shortcut.key.space");
    return KEY_SYMBOLS[part] ?? (part.length === 1 ? part.toUpperCase() : part);
  }

  return shortcut.split("+").map((part) => <kbd key={part}>{keyName(part)}</kbd>);
}

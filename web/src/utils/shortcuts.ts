import type { ShortcutAction } from "../types/ShortcutAction";

// Display order for the settings tab and the help dialog.
export const SHORTCUT_ACTIONS: ShortcutAction[] = [
  "next_post",
  "prev_post",
  "next_post_in_feed",
  "prev_post_in_feed",
  "close_reader",
  "toggle_read",
  "toggle_read_later",
  "toggle_archive",
  "open_original",
  "focus_search",
  "navigate_home",
  "navigate_read_later",
  "navigate_archive",
  "navigate_radar",
  "show_help",
];

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta"]);

// Keys that can't be stored as typed: " " is invisible and "+" is the separator.
const RENAMED_KEYS: Record<string, string> = { " ": "Space", "+": "Plus" };

/**
 * The stored key for a keypress, e.g. "j", "shift+j", "?", "ctrl+k", "Escape".
 * Returns null for a lone modifier.
 */
export function keyFromEvent(e: KeyboardEvent): string | null {
  if (MODIFIER_KEYS.has(e.key)) return null;
  const isLetter = e.key.length === 1 && e.key.toLowerCase() !== e.key.toUpperCase();
  const isNamedKey = e.key.length > 1;
  const key = RENAMED_KEYS[e.key] ?? (isLetter ? e.key.toLowerCase() : e.key);
  // Symbols already include shift ("?" is shift+/), so only letters and named keys get it.
  const shift = e.shiftKey && (isLetter || isNamedKey);
  const modifiers = [e.ctrlKey && "ctrl", e.altKey && "alt", e.metaKey && "meta", shift && "shift"].filter(Boolean);
  return [...modifiers, key].join("+");
}

/** True for keypresses meant for something else: a text field, a dialog, or an IME. */
export function shouldIgnoreKeypress(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.isComposing) return true;
  if (!(e.target instanceof HTMLElement)) return false;
  return e.target.isContentEditable
    || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
    || e.target.closest("dialog") !== null;
}

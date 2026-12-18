import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useResetShortcut, useShortcuts, useUpdateShortcut } from "../../hooks/useShortcuts";
import type { ShortcutAction } from "../../types/ShortcutAction";
import type { Shortcuts as ShortcutBindings } from "../../types/Shortcuts";
import { errorMessage } from "../../utils/error";
import { keyFromEvent, SHORTCUT_ACTIONS } from "../../utils/shortcuts";
import { ShortcutKeys } from "../common/ShortcutKeys";

interface RowProps {
  action: ShortcutAction;
  shortcuts: ShortcutBindings;
}

function ShortcutRow({ action, shortcuts }: RowProps) {
  const { t } = useTranslation();
  const update = useUpdateShortcut();
  const reset = useResetShortcut();
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function record(e: React.KeyboardEvent) {
    // Tab moves focus on as usual, and the blur cancels recording.
    if (e.key === "Tab") return;
    // Handled here, so the window shortcut handlers skip this keypress.
    e.preventDefault();
    if (e.key === "Escape") {
      setRecording(false);
      return;
    }
    const key = keyFromEvent(e.nativeEvent);
    // A lone modifier: wait for the key it goes with.
    if (!key) return;
    setRecording(false);
    const owner = SHORTCUT_ACTIONS.find((other) => other !== action && shortcuts[other] === key);
    if (owner) {
      setError(t("settings.shortcuts.already_used", { action: t(`shortcut.action.${owner}`) }));
      return;
    }
    setError(null);
    update.mutate({ action, key }, { onError: (err) => setError(errorMessage(err)) });
  }

  function resetToDefault() {
    setError(null);
    reset.mutate(action, { onError: (err) => setError(errorMessage(err)) });
  }

  return (
    <div>
      <div className="settings-field">
        <label>{t(`shortcut.action.${action}`)}</label>
        {recording ? (
          <button
            className="btn btn-ghost shortcut-recording"
            autoFocus
            onKeyDown={record}
            onBlur={() => setRecording(false)}
          >
            {t("settings.shortcuts.recording")}
          </button>
        ) : (
          <span className="shortcut-keys">
            <ShortcutKeys shortcut={shortcuts[action]} />
          </span>
        )}
        <button className="btn btn-ghost shortcut-btn" onClick={() => setRecording(true)}>
          {t("settings.shortcuts.change")}
        </button>
        <button className="btn btn-ghost shortcut-btn" onClick={resetToDefault}>
          {t("settings.shortcuts.reset")}
        </button>
      </div>
      {error && <p className="settings-status settings-status-err">{error}</p>}
    </div>
  );
}

export function Shortcuts() {
  const { t } = useTranslation();
  const { data: shortcuts } = useShortcuts();
  if (!shortcuts) return null;

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">{t("settings.shortcuts.title")}</h2>
      <p className="settings-hint shortcut-intro-hint">
        <Trans
          i18nKey="settings.shortcuts.intro_hint"
          components={{ shortcut: <ShortcutKeys shortcut={shortcuts.show_help} /> }}
        />
      </p>
      {SHORTCUT_ACTIONS.map((action) => (
        <ShortcutRow key={action} action={action} shortcuts={shortcuts} />
      ))}
      <p className="settings-hint shortcut-footer-hint">
        {t("settings.shortcuts.cancel_hint")} {t("settings.shortcuts.reset_hint")}
      </p>
    </div>
  );
}

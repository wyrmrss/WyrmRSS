import { useTranslation } from "react-i18next";
import { ToggleOption } from "../common/ToggleOption";

interface Props {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  url: string;
  onUrlChange: (url: string) => void;
  canEdit: boolean;
}

/** RSSHub fields of the Integrations form. The URL is kept while toggled off, so re-enabling restores it. */
export function RSSHub({ enabled, onEnabledChange, url, onUrlChange, canEdit }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <h2 className="settings-section-title">RSSHub</h2>
      <ToggleOption checked={enabled} disabled={!canEdit} onChange={onEnabledChange}>
        {t("settings.integrations.rsshub.enabled")}
      </ToggleOption>
      {enabled && (
        <div className="settings-field">
          <label htmlFor="rsshub-instance">{t("settings.integrations.rsshub.instance_url")}</label>
          <input
            id="rsshub-instance"
            type="url"
            required
            disabled={!canEdit}
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder="https://rsshub.app"
          />
        </div>
      )}
      <p className="settings-hint">{t("settings.integrations.rsshub.paused_hint")}</p>
    </>
  );
}

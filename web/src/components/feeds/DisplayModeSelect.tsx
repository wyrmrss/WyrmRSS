import { useTranslation } from "react-i18next";
import type { DisplayMode } from "../../types/DisplayMode";

interface Props {
  value: DisplayMode;
  onChange: (value: DisplayMode) => void;
}

// Shared by AddFeedForm/EditFeedForm: controls how a feed's posts are shown.
// Native <option title> tooltips render off-position in most browsers, so the
// description is shown as static text under the select instead.
export function DisplayModeSelect({ value, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="display-mode-field">
      <select value={value} onChange={(e) => onChange(e.target.value as DisplayMode)}>
        <option value="river">{t("feed.display_mode.river.label")}</option>
        <option value="feed_only">{t("feed.display_mode.feed_only.label")}</option>
        <option value="radar">{t("feed.display_mode.radar.label")}</option>
      </select>
      <p className="field-hint">{t(`feed.display_mode.${value}.description`)}</p>
    </div>
  );
}

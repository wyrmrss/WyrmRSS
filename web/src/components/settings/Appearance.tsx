import { useTranslation } from "react-i18next";
import { useTheme, PALETTES } from "../../hooks/useTheme";
import type { AccentKey } from "../../hooks/useTheme";
import { SegmentedControl } from "../common/SegmentedControl";

export function Appearance() {
  const { t } = useTranslation();
  const {
    theme,
    setTheme,
    accent,
    setAccent,
    fontSize,
    setFontSize,
    density,
    setDensity,
    snippetLines,
    setSnippetLines,
    hideThumbnails,
    setHideThumbnails,
  } = useTheme();

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">{t("settings.appearance.theme.title")}</h2>
      <div className="settings-field">
        <label>{t("settings.appearance.theme.mode")}</label>
        <SegmentedControl
          value={theme}
          onChange={setTheme}
          options={[
            { value: "light", label: t("settings.appearance.theme.light") },
            { value: "dark", label: t("settings.appearance.theme.dark") },
          ]}
        />
      </div>

      <h2 className="settings-section-title">{t("settings.appearance.accent_color.title")}</h2>
      <div className="appearance-accents">
        {(Object.keys(PALETTES) as AccentKey[]).map((key) => (
          <button
            key={key}
            className={`appearance-accent-btn${accent === key ? " active" : ""}`}
            style={{ "--dot-color": PALETTES[key].light } as React.CSSProperties}
            onClick={() => setAccent(key)}
            title={t(`theme.accent.${key}`)}
          >
            <span className="appearance-accent-dot" />
            <span className="appearance-accent-label">{t(`theme.accent.${key}`)}</span>
          </button>
        ))}
      </div>

      <h2 className="settings-section-title">{t("settings.appearance.font.title")}</h2>
      <div className="settings-field">
        <label>{t("settings.appearance.font.size")}</label>
        <SegmentedControl
          value={fontSize}
          onChange={setFontSize}
          options={[
            { value: "small", label: t("settings.appearance.font.small") },
            { value: "default", label: t("settings.appearance.font.default") },
            { value: "large", label: t("settings.appearance.font.large") },
          ]}
        />
      </div>
      <h2 className="settings-section-title">{t("settings.appearance.post_list.title")}</h2>
      <div className="settings-field">
        <label>{t("settings.appearance.post_list.rows")}</label>
        <SegmentedControl
          value={density}
          onChange={setDensity}
          options={[
            { value: "title", label: t("settings.appearance.post_list.title_only") },
            { value: "card", label: t("settings.appearance.post_list.card") },
          ]}
        />
      </div>
      {density === "card" && (
        <div className="settings-field">
          <label>{t("settings.appearance.post_list.hide_thumbnails")}</label>
          <input
            type="checkbox"
            checked={hideThumbnails}
            onChange={(e) => setHideThumbnails(e.target.checked)}
          />
        </div>
      )}
      {density === "card" && (
        <div className="settings-field">
          <label>{t("settings.appearance.post_list.snippet_lines")}</label>
          <SegmentedControl
            value={snippetLines}
            onChange={setSnippetLines}
            options={[
              { value: 0, label: t("common.off") },
              { value: 1, label: "1" },
              { value: 2, label: "2" },
              { value: 3, label: "3" },
            ]}
          />
        </div>
      )}
      <p className="settings-hint">
        {t("settings.hints.take_effect_immediately")} {t("settings.hints.saved_on_device")}
      </p>
    </div>
  );
}

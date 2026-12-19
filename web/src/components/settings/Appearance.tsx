import { useTranslation } from "react-i18next";
import { useTheme, PALETTES } from "../../hooks/useTheme";
import type { AccentKey } from "../../hooks/useTheme";
import { useIsMobile } from "../../hooks/useIsMobile";
import { SegmentedControl } from "../common/SegmentedControl";

export function Appearance() {
  const { t } = useTranslation();
  const {
    theme,
    setTheme,
    accent,
    setAccent,
    globalFontSize,
    setGlobalFontSize,
    density,
    setDensity,
    snippetLines,
    setSnippetLines,
    hideThumbnails,
    setHideThumbnails,
    readerFontSize,
    setReaderFontSize,
    readerLineSpacing,
    setReaderLineSpacing,
    readerContentWidth,
    setReaderContentWidth,
  } = useTheme();
  const isMobile = useIsMobile();

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">{t("settings.appearance.global.title")}</h2>
      <div className="settings-field">
        <label>{t("settings.appearance.global.theme")}</label>
        <SegmentedControl
          value={theme}
          onChange={setTheme}
          options={[
            { value: "light", label: t("settings.appearance.theme.light") },
            { value: "dark", label: t("settings.appearance.theme.dark") },
          ]}
        />
      </div>
      <div className="settings-field">
        <label>{t("settings.appearance.global.accent_color")}</label>
        <div className="appearance-accents">
          {(Object.keys(PALETTES) as AccentKey[]).map((key) => (
            <button
              key={key}
              className={`appearance-accent-btn${accent === key ? " active" : ""}`}
              style={{ "--dot-color": PALETTES[key][theme] } as React.CSSProperties}
              onClick={() => setAccent(key)}
              title={t(`theme.accent.${key}`)}
              aria-label={t(`theme.accent.${key}`)}
            >
              <span className="appearance-accent-dot" />
            </button>
          ))}
        </div>
      </div>
      <div className="settings-field">
        <label>{t("settings.appearance.global.font_size")}</label>
        <SegmentedControl
          value={globalFontSize}
          onChange={setGlobalFontSize}
          options={[
            { value: "small", label: t("settings.appearance.font.small") },
            { value: "default", label: t("settings.appearance.font.default") },
            { value: "large", label: t("settings.appearance.font.large") },
          ]}
        />
      </div>
      <h2 className="settings-section-title">{t("settings.appearance.reader.title")}</h2>
      <div className="settings-field">
        <label>{t("settings.appearance.reader.font_size")}</label>
        <SegmentedControl
          value={readerFontSize}
          onChange={setReaderFontSize}
          options={[
            { value: "small", label: t("settings.appearance.font.small") },
            { value: "default", label: t("settings.appearance.font.default") },
            { value: "large", label: t("settings.appearance.font.large") },
          ]}
        />
      </div>
      <div className="settings-field">
        <label>{t("settings.appearance.reader.line_spacing")}</label>
        <SegmentedControl
          value={readerLineSpacing}
          onChange={setReaderLineSpacing}
          options={[
            { value: "tight", label: t("settings.appearance.reader.tight") },
            { value: "default", label: t("settings.appearance.font.default") },
            { value: "loose", label: t("settings.appearance.reader.loose") },
          ]}
        />
      </div>
      {/* The phone reader always fills the screen width. */}
      {!isMobile && (
        <div className="settings-field">
          <label>{t("settings.appearance.reader.content_width")}</label>
          <SegmentedControl
            value={readerContentWidth}
            onChange={setReaderContentWidth}
            options={[
              { value: "narrow", label: t("settings.appearance.reader.narrow") },
              { value: "default", label: t("settings.appearance.font.default") },
              { value: "wide", label: t("settings.appearance.reader.wide") },
              { value: "full", label: t("settings.appearance.reader.full") },
            ]}
          />
        </div>
      )}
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

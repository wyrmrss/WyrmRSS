import { useState } from "react";
import { useTranslation } from "react-i18next";
import { availableLanguages, setLanguage } from "../../i18n";
import { useSettings, useUpdateSettings } from "../../hooks/useSettings";
import { STORAGE_KEYS } from "../../utils/constants";
import type { Settings } from "../../types/Settings";
import type { ReadMode } from "../../types/ReadMode";
import { marksReadOnOpen } from "../../utils/readMode";
import { SegmentedControl } from "../common/SegmentedControl";

function LanguageField() {
  const { t } = useTranslation();
  const [choice, setChoice] = useState(() => localStorage.getItem(STORAGE_KEYS.language) ?? "");

  function handleChange(value: string) {
    setChoice(value);
    setLanguage(value === "" ? null : value);
  }

  return (
    <div className="settings-field">
      <label>{t("settings.general.language.display_language")}</label>
      <select value={choice} onChange={(e) => handleChange(e.target.value)}>
        <option value="">{t("settings.general.language.system_default")}</option>
        {availableLanguages.map((language) => (
          <option key={language} value={language}>
            {new Intl.DisplayNames([language], { type: "language" }).of(language)}
          </option>
        ))}
      </select>
    </div>
  );
}

function GeneralForm({ initial }: { initial: Settings }) {
  const { t } = useTranslation();
  const [pageSize, setPageSize] = useState(String(initial.page_size));
  const [readMode, setReadMode] = useState<ReadMode>(initial.read_mode);
  const [expireReadAfterDays, setExpireReadAfterDays] = useState(String(initial.expire_read_after_days ?? ""));
  const [expireUnreadAfterDays, setExpireUnreadAfterDays] = useState(String(initial.expire_unread_after_days ?? ""));
  const [readDelaySecs, setReadDelaySecs] = useState(String(initial.read_delay_secs));

  const update = useUpdateSettings();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    update.mutate({
      page_size: parseInt(pageSize),
      read_mode: readMode,
      expire_read_after_days: parseInt(expireReadAfterDays),
      expire_unread_after_days: parseInt(expireUnreadAfterDays),
      read_delay_secs: parseInt(readDelaySecs),
    });
  }

  return (
    <form className="settings-section" onSubmit={handleSubmit}>
      <h2 className="settings-section-title">{t("settings.general.language.title")}</h2>
      <LanguageField />

      <h2 className="settings-section-title">{t("settings.general.reading.title")}</h2>
      <div className="settings-field">
        <label>{t("settings.general.reading.mark_as_read")}</label>
        <SegmentedControl
          value={readMode}
          onChange={setReadMode}
          options={[
            { value: "on_open", label: t("settings.general.reading.read_mode.on_open") },
            { value: "on_scroll", label: t("settings.general.reading.read_mode.on_scroll") },
            { value: "manually", label: t("settings.general.reading.read_mode.manually") },
            { value: "disabled", label: t("settings.general.reading.read_mode.disabled") },
          ]}
        />
      </div>
      {marksReadOnOpen(readMode) && (
        <div className="settings-field">
          <label>{t("settings.general.reading.mark_as_read_delay")}</label>
          <input type="number" min={0} value={readDelaySecs} onChange={(e) => setReadDelaySecs(e.target.value)} required />
        </div>
      )}
      <div className="settings-field">
        <label>{t("settings.general.reading.page_size")}</label>
        <input type="number" min={1} value={pageSize} onChange={(e) => setPageSize(e.target.value)} required />
      </div>
      <div className="settings-field">
        <label>{t("settings.general.reading.delete_read_after")}</label>
        <input type="number" min={1} placeholder={t("common.never")} value={expireReadAfterDays} onChange={(e) => setExpireReadAfterDays(e.target.value)} />
      </div>
      <div className="settings-field">
        <label>{t("settings.general.reading.delete_unread_after")}</label>
        <input type="number" min={1} placeholder={t("common.never")} value={expireUnreadAfterDays} onChange={(e) => setExpireUnreadAfterDays(e.target.value)} />
      </div>
      <p className="settings-hint">{t("settings.general.reading.never_deleted_hint")}</p>

      <div className="settings-form-actions">
        <button className="btn btn-primary" type="submit" disabled={update.isPending}>
          {update.isPending ? t("common.saving") : t("common.save")}
        </button>
        {update.isSuccess && <span className="settings-status settings-status-ok">{t("common.saved")}</span>}
        {update.isError && <span className="settings-status settings-status-err">{t("common.save_failed")}</span>}
      </div>
      <p className="settings-hint">{t("settings.hints.take_effect_immediately")}</p>
    </form>
  );
}

export function General() {
  const { data } = useSettings();
  if (!data) return null;
  return <GeneralForm initial={data} />;
}

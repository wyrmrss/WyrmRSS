import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TbDownload } from "react-icons/tb";
import { useImportOpml } from "../../hooks/useSettings";
import { apiFetch, ENDPOINTS } from "../../utils/api";

export function Opml() {
  const { t } = useTranslation();
  const { mutate, isPending, isSuccess, isError } = useImportOpml();
  const [dragging, setDragging] = useState(false);

  function handleFile(file: File) {
    mutate(file);
  }


  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">{t("settings.opml.import.title")}</h2>
      <label
        className={`opml-dropzone${dragging ? " dragging" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <span>{t("settings.opml.import.dropzone")}</span>
        <input type="file" accept=".opml,.xml" onChange={handleChange} style={{ display: "none" }} />
      </label>
      <p className="settings-hint">
        {t("settings.opml.import.folders_hint")} {t("settings.opml.import.duplicates_hint")}
      </p>
      {isPending && <p className="settings-status">{t("settings.opml.import.importing")}</p>}
      {isSuccess && (
        <p className="settings-status settings-status-ok">{t("settings.opml.import.done")}</p>
      )}
      {isError && (
        <p className="settings-status settings-status-err">{t("settings.opml.import.failed")}</p>
      )}

      <h2 className="settings-section-title">{t("settings.opml.export.title")}</h2>
      <button
        className="btn btn-ghost settings-export-btn"
        onClick={async () => {
          const res = await apiFetch(ENDPOINTS.settings.export());
          if (!res.ok) return;
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "wyrm.opml";
          a.click();
          URL.revokeObjectURL(url);
        }}
      >
        <TbDownload /> {t("settings.opml.export.button")}
      </button>
    </div>
  );
}

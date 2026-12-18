import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TbEdit, TbPlus, TbTrash } from "react-icons/tb";
import { useDeleteHostCredential, useHostCredentials } from "../../hooks/useHostCredentials";
import { AddCredentialForm } from "../credentials/AddCredentialForm";
import { EditCredentialForm } from "../credentials/EditCredentialForm";
import type { HostCredential } from "../../types/HostCredential";

function CredentialRow({ credential }: { credential: HostCredential }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const { mutate: deleteCredential } = useDeleteHostCredential();

  return (
    <>
      <div className={`settings-table-row${editing ? " editing" : ""}`}>
        <span className="settings-table-title" title={credential.host}>
          {credential.host}
        </span>
        <span className="settings-table-badge">
          <span className="credential-kind">{t(`credential.kind.${credential.kind}.badge`)}</span>
        </span>
        <span className="settings-table-url" title={credential.name}>
          {credential.name}
        </span>
        <div className="settings-table-actions">
          <button
            className={`settings-table-btn${editing ? " active" : ""}`}
            onClick={() => setEditing((e) => !e)}
            title={t("common.edit")}
          >
            <TbEdit />
          </button>
          <button
            className="settings-table-btn settings-table-btn-delete"
            onClick={() => deleteCredential(credential.id)}
            title={t("common.delete")}
          >
            <TbTrash />
          </button>
        </div>
      </div>
      {editing && (
        <div className="settings-table-edit">
          <EditCredentialForm credential={credential} onClose={() => setEditing(false)} />
        </div>
      )}
    </>
  );
}

export function Credentials() {
  const { t } = useTranslation();
  const { data: credentials, isLoading } = useHostCredentials();
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);

  if (isLoading) return <div className="pane-empty">{t("common.loading")}</div>;

  const query = search.toLowerCase();
  const filtered = (credentials ?? [])
    .filter((c) => c.host.includes(query) || c.name.toLowerCase().includes(query))
    .sort((a, b) => a.host.localeCompare(b.host));

  return (
    <div className="settings-table-wrap">
      <div className="settings-table-toolbar">
        <input
          className="settings-table-search"
          placeholder={t("search.credentials.placeholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className={`btn ${adding ? "btn-ghost" : "btn-primary"} settings-table-add-btn`}
          onClick={() => setAdding((a) => !a)}
        >
          <TbPlus /> {adding ? t("common.cancel") : t("settings.credentials.add_credential")}
        </button>
      </div>
      {adding && (
        <div className="settings-table-edit">
          <AddCredentialForm onClose={() => setAdding(false)} />
        </div>
      )}
      {!credentials?.length ? (
        <div className="settings-empty">{t("settings.credentials.empty")}</div>
      ) : (
        <div className="settings-table credentials-table">
          <div className="settings-table-header">
            <span className="settings-table-title">{t("settings.credentials.columns.host")}</span>
            <span className="settings-table-badge">{t("settings.credentials.columns.kind")}</span>
            <span className="settings-table-url">{t("settings.credentials.columns.name")}</span>
            <span className="settings-table-actions" />
          </div>
          {filtered.map((credential) => (
            <CredentialRow key={credential.id} credential={credential} />
          ))}
          {filtered.length === 0 && (
            <div className="pane-empty">{t("search.credentials.no_match")}</div>
          )}
        </div>
      )}
    </div>
  );
}

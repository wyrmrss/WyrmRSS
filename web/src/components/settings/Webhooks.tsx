import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TbEdit, TbPlus, TbTrash } from "react-icons/tb";
import { useDeleteWebhook, useWebhooks } from "../../hooks/useWebhooks";
import { AddWebhookForm } from "../webhooks/AddWebhookForm";
import { EditWebhookForm } from "../webhooks/EditWebhookForm";
import type { Webhook } from "../../types/Webhook";

function WebhookRow({ webhook }: { webhook: Webhook }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const { mutate: deleteWebhook } = useDeleteWebhook();

  return (
    <>
      <div className={`settings-table-row${editing ? " editing" : ""}`}>
        <span className="settings-table-title">{webhook.name}</span>
        <span className="settings-table-badge">
          <span className={`webhook-kind webhook-kind-${webhook.kind}`}>
            {webhook.kind === "custom" ? t("webhook.kind.custom") : webhook.kind}
          </span>
        </span>
        <span className="settings-table-url" title={webhook.url}>
          {webhook.url}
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
            onClick={() => deleteWebhook(webhook.id)}
            title={t("common.delete")}
          >
            <TbTrash />
          </button>
        </div>
      </div>
      {editing && (
        <div className="settings-table-edit">
          <EditWebhookForm webhook={webhook} onClose={() => setEditing(false)} />
        </div>
      )}
    </>
  );
}

export function Webhooks() {
  const { t } = useTranslation();
  const { data: webhooks, isLoading } = useWebhooks();
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);

  if (isLoading) return <div className="pane-empty">{t("common.loading")}</div>;

  const query = search.toLowerCase();
  const filtered = (webhooks ?? [])
    .filter((w) => w.name.toLowerCase().includes(query) || w.url.toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="settings-table-wrap">
      <div className="settings-table-toolbar">
        <input
          className="settings-table-search"
          placeholder={t("search.webhooks.placeholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className={`btn ${adding ? "btn-ghost" : "btn-primary"} settings-table-add-btn`}
          onClick={() => setAdding((a) => !a)}
        >
          <TbPlus /> {adding ? t("common.cancel") : t("settings.webhooks.add_webhook")}
        </button>
      </div>
      {adding && (
        <div className="settings-table-edit">
          <AddWebhookForm onClose={() => setAdding(false)} />
        </div>
      )}
      {!webhooks?.length ? (
        <div className="settings-empty">{t("settings.webhooks.empty")}</div>
      ) : (
        <div className="settings-table webhooks-table">
          <div className="settings-table-header">
            <span className="settings-table-title">{t("settings.webhooks.columns.name")}</span>
            <span className="settings-table-badge">{t("settings.webhooks.columns.kind")}</span>
            <span className="settings-table-url">{t("settings.webhooks.columns.url")}</span>
            <span className="settings-table-actions" />
          </div>
          {filtered.map((webhook) => (
            <WebhookRow key={webhook.id} webhook={webhook} />
          ))}
          {filtered.length === 0 && <div className="pane-empty">{t("search.webhooks.no_match")}</div>}
        </div>
      )}
    </div>
  );
}

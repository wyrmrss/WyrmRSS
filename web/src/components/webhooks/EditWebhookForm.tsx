import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useUpdateWebhook } from "../../hooks/useWebhooks";
import type { UpdateWebhook } from "../../types/UpdateWebhook";
import type { Webhook } from "../../types/Webhook";
import type { WebhookKind } from "../../types/WebhookKind";
import { DEFAULT_WEBHOOK_TEMPLATE } from "../../utils/webhook";
import { IS_TOUCH } from "../../utils/utils";
import { errorMessage } from "../../utils/error";

interface Props {
  webhook: Webhook;
  onClose: () => void;
}

export function EditWebhookForm({ webhook, onClose }: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState(webhook.name);
  const [kind, setKind] = useState<WebhookKind>(webhook.kind);
  const [url, setUrl] = useState(webhook.url);
  const [template, setTemplate] = useState(webhook.payload_template ?? "");
  const update = useUpdateWebhook();

  const isCustom = kind === "custom";

  function selectKind(next: WebhookKind) {
    setKind(next);
    if (next === "custom" && template.trim() === "") setTemplate(DEFAULT_WEBHOOK_TEMPLATE);
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const body: UpdateWebhook = { name, url, kind };
    if (isCustom) {
      body.payload_template = template;
    }
    update.mutate({ id: webhook.id, body }, { onSuccess: onClose });
  }

  return (
    <form className="entity-form add-webhook-form" onSubmit={handleSubmit}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("form.webhook.name_placeholder")}
        required
        autoFocus={!IS_TOUCH}
      />
      <select value={kind} onChange={(e) => selectKind(e.target.value as WebhookKind)}>
        <option value="discord">Discord</option>
        <option value="slack">Slack</option>
        <option value="custom">{t("webhook.kind.custom")}</option>
      </select>
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder={t("form.webhook.url_placeholder")}
        type="url"
        required
      />
      {isCustom && (
        <>
          <textarea
            className="webhook-template"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            placeholder={t("form.webhook.template_placeholder")}
            rows={8}
            spellCheck={false}
          />
          <p className="form-hint">
            {t("form.webhook.variables")} <code>{"${feed.title}"}</code> <code>{"${feed.url}"}</code>{" "}
            <code>{"${feed.folder}"}</code> <code>{"${posts}"}</code>{" "}
            <code>{"${posts_count}"}</code>
          </p>
        </>
      )}
      {update.isError && (
        <p className="form-error">{errorMessage(update.error)}</p>
      )}
      <div className="entity-form-actions">
        <button className="btn btn-primary" type="submit" disabled={update.isPending}>
          {update.isPending ? t("common.saving") : t("common.save")}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onClose}>
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}

import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { isTauri } from "@tauri-apps/api/core";
import { useAccount, useUpdateFeverPassword } from "../../hooks/useAccount";
import { useLocalInstance, useUpdateLocalInstance } from "../../hooks/useLocalInstance";
import type { AccountResponse } from "../../types/AccountResponse";
import type { LocalInstanceResponse } from "../../types/LocalInstanceResponse";
import { Fever } from "../integrations/Fever";
import { RSSHub } from "../integrations/RSSHub";

type SaveStatus = "idle" | "saving" | "saved" | "failed";

interface Props {
  initial: LocalInstanceResponse;
  account: AccountResponse;
}

/** Admins change the integrations, every user can set their own Fever password once Fever is on. */
function IntegrationsForm({ initial, account }: Props) {
  const { t } = useTranslation();
  const canEdit = account.is_admin;
  const [rsshubUrl, setRsshubUrl] = useState(initial.rsshub_instance ?? "");
  const [rsshubEnabled, setRsshubEnabled] = useState(rsshubUrl !== "");
  const [feverEnabled, setFeverEnabled] = useState(initial.fever_enabled);
  const [feverPassword, setFeverPassword] = useState("");
  const [status, setStatus] = useState<SaveStatus>("idle");
  const updateInstance = useUpdateLocalInstance();
  const updateFeverPassword = useUpdateFeverPassword();
  // Desktop doesn't serve the Fever API.
  const showFever = !isTauri();
  const canSave = canEdit || (showFever && feverEnabled);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    try {
      // Instance first, the server only accepts a Fever password once Fever is on.
      if (canEdit) {
        await updateInstance.mutateAsync({
          rsshub_instance: rsshubEnabled ? rsshubUrl.trim() || null : null,
          fever_enabled: showFever ? feverEnabled : undefined,
        });
      }
      if (showFever && feverEnabled && feverPassword !== "") {
        await updateFeverPassword.mutateAsync({ password: feverPassword });
        setFeverPassword("");
      }
      setStatus("saved");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <form className="settings-section" onSubmit={handleSubmit}>
      <RSSHub
        enabled={rsshubEnabled}
        onEnabledChange={setRsshubEnabled}
        url={rsshubUrl}
        onUrlChange={setRsshubUrl}
        canEdit={canEdit}
      />
      {showFever && (
        <Fever
          enabled={feverEnabled}
          onEnabledChange={setFeverEnabled}
          password={feverPassword}
          onPasswordChange={setFeverPassword}
          account={account}
          canEdit={canEdit}
        />
      )}
      {canSave && (
        <div className="settings-form-actions">
          <button className="btn btn-primary" type="submit" disabled={status === "saving"}>
            {status === "saving" ? t("common.saving") : t("common.save")}
          </button>
          {status === "saved" && (
            <span className="settings-status settings-status-ok">{t("common.saved")}</span>
          )}
          {status === "failed" && (
            <span className="settings-status settings-status-err">{t("common.save_failed")}</span>
          )}
        </div>
      )}
      <p className="settings-hint">
        {canEdit ? t("settings.hints.take_effect_immediately") : t("settings.hints.admin_only")}
      </p>
    </form>
  );
}

export function Integrations() {
  const { data: instance } = useLocalInstance();
  const { data: account } = useAccount();
  if (!instance || !account) return null;
  return <IntegrationsForm initial={instance} account={account} />;
}

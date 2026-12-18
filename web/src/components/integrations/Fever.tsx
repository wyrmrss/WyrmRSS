import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TbCheck, TbCopy } from "react-icons/tb";
import type { AccountResponse } from "../../types/AccountResponse";
import { AUTH } from "../../utils/constants";
import { ToggleOption } from "../common/ToggleOption";
import { PasswordInput } from "../common/PasswordInput";

interface Props {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  password: string;
  onPasswordChange: (password: string) => void;
  account: AccountResponse;
  canEdit: boolean;
}

/** Copies through a hidden textarea. Unlike the Clipboard API, this also works over plain HTTP. */
function copyWithSelection(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

/** Fever fields of the Integrations form. Admins turn Fever on, every user sets their own password. */
export function Fever({ enabled, onEnabledChange, password, onPasswordChange, account, canEdit }: Props) {
  const { t } = useTranslation();
  const serverAddress = `${window.location.origin}/api/fever/`;
  const [copied, setCopied] = useState(false);

  function copyServerAddress() {
    copyWithSelection(serverAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <>
      <h2 className="settings-section-title">Fever</h2>
      <ToggleOption checked={enabled} disabled={!canEdit} onChange={onEnabledChange}>
        {t("settings.integrations.fever.enabled")}
      </ToggleOption>
      <p className="settings-hint">{t("settings.integrations.fever.hint")}</p>
      {enabled && (
        <>
          <div className="settings-field">
            <label>{t("settings.integrations.fever.server_address")}</label>
            <button
              type="button"
              className="settings-field-value settings-copy-value"
              onClick={copyServerAddress}
              title={t("settings.integrations.fever.copy")}
            >
              {serverAddress}
              {copied ? <TbCheck /> : <TbCopy />}
            </button>
          </div>
          <div className="settings-field">
            <label>{t("settings.integrations.fever.username")}</label>
            <span className="settings-field-value">{account.username}</span>
          </div>
          <div className="settings-field">
            <label htmlFor="fever-password">{t("settings.integrations.fever.password")}</label>
            <PasswordInput
              id="fever-password"
              minLength={AUTH.minPasswordLength}
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              autoComplete="new-password"
              placeholder={
                account.has_fever_password
                  ? "••••••••"
                  : t("settings.integrations.fever.password_not_set", { length: AUTH.minPasswordLength })
              }
            />
          </div>
          <p className="settings-hint">{t("settings.integrations.fever.separate_password_hint")}</p>
        </>
      )}
    </>
  );
}

import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useCreateHostCredential } from "../../hooks/useHostCredentials";
import type { HostCredentialKind } from "../../types/HostCredentialKind";
import { errorMessage } from "../../utils/error";
import { CredentialHostHint } from "./CredentialHostHint";
import { PasswordInput } from "../common/PasswordInput";

interface Props {
  onClose: () => void;
}

export function AddCredentialForm({ onClose }: Props) {
  const { t } = useTranslation();
  const [host, setHost] = useState("");
  const [kind, setKind] = useState<HostCredentialKind>("basic_auth");
  const [name, setName] = useState("");
  const [secret, setSecret] = useState("");
  const create = useCreateHostCredential();

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    create.mutate({ host, kind, name, secret }, { onSuccess: onClose });
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <input
        value={host}
        onChange={(e) => setHost(e.target.value)}
        placeholder={t("form.credential.host_placeholder")}
        required
        autoFocus
      />
      <CredentialHostHint />
      <select value={kind} onChange={(e) => setKind(e.target.value as HostCredentialKind)}>
        <option value="basic_auth">{t("credential.kind.basic_auth.label")}</option>
        <option value="custom_header">{t("credential.kind.custom_header.label")}</option>
      </select>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t(`form.credential.${kind}.name_placeholder`)}
        autoComplete="off"
        required
      />
      <PasswordInput
        value={secret}
        onChange={(e) => setSecret(e.target.value)}
        placeholder={t(`form.credential.${kind}.secret_placeholder`)}
        autoComplete="new-password"
        required
      />
      {create.isError && (
        <p className="form-error">{errorMessage(create.error)}</p>
      )}
      <div className="entity-form-actions">
        <button className="btn btn-primary" type="submit" disabled={create.isPending}>
          {create.isPending ? t("common.adding") : t("common.add")}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onClose}>
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}

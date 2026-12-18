import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useUpdateHostCredential } from "../../hooks/useHostCredentials";
import type { HostCredential } from "../../types/HostCredential";
import type { HostCredentialKind } from "../../types/HostCredentialKind";
import { errorMessage } from "../../utils/error";
import { IS_TOUCH } from "../../utils/utils";
import { CredentialHostHint } from "./CredentialHostHint";
import { PasswordInput } from "../common/PasswordInput";

interface Props {
  credential: HostCredential;
  onClose: () => void;
}

export function EditCredentialForm({ credential, onClose }: Props) {
  const { t } = useTranslation();
  const [host, setHost] = useState(credential.host);
  const [kind, setKind] = useState<HostCredentialKind>(credential.kind);
  const [name, setName] = useState(credential.name);
  // The API never returns the secret; left empty, the server keeps the saved one.
  const [secret, setSecret] = useState("");
  const update = useUpdateHostCredential();

  // A password reused as a header value (or vice versa) is almost certainly wrong.
  const kindChanged = kind !== credential.kind;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    update.mutate({ id: credential.id, body: { host, kind, name, secret } }, { onSuccess: onClose });
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <input
        value={host}
        onChange={(e) => setHost(e.target.value)}
        placeholder={t("form.credential.host_placeholder")}
        required
        autoFocus={!IS_TOUCH}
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
        placeholder={
          kindChanged
            ? t(`form.credential.${kind}.secret_placeholder`)
            : t(`form.credential.${kind}.secret_saved_placeholder`)
        }
        autoComplete="new-password"
        required={kindChanged}
      />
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

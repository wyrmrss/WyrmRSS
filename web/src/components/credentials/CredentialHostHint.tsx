import { Trans } from "react-i18next";

/** Explains host matching, which is by host *and* port. */
export function CredentialHostHint() {
  return (
    <p className="form-hint">
      <Trans i18nKey="form.credential.host_hint.matching" components={{ code: <code /> }} />{" "}
      <Trans i18nKey="form.credential.host_hint.http" components={{ code: <code /> }} />{" "}
      <Trans i18nKey="form.credential.host_hint.port" components={{ code: <code /> }} />
    </p>
  );
}

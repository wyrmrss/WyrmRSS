import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { oidcSignup } from "../../api/auth";
import { useNewPassword } from "../../hooks/useNewPassword";
import { AUTH } from "../../utils/constants";
import { errorMessage, throwApiError } from "../../utils/error";
import type { OidcSignupResponse } from "../../types/OidcSignupResponse";
import { ToggleOption } from "../common/ToggleOption";
import { NewPasswordFields } from "./NewPasswordFields";

/** Starts a sign-up at the identity provider. The account is created when it redirects back. */
export function OidcSignUpForm() {
  const { t } = useTranslation();
  const [username, setUsername] = useState("");
  const [includePassword, setIncludePassword] = useState(false);
  const newPassword = useNewPassword();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const returnTo = location.pathname + location.search + location.hash;
      const response = await oidcSignup(
        { username, password: includePassword ? newPassword.password : null },
        returnTo,
      );
      if (response.ok) {
        const { url }: OidcSignupResponse = await response.json();
        window.location.assign(url);
        return;
      }
      await throwApiError(response);
    } catch (e) {
      setError(errorMessage(e));
    }
    setSubmitting(false);
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    void submit();
  }

  const ready = username.trim() !== "" && (!includePassword || newPassword.ready);

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <label className="setup-field">
        {t("username.label")}
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          placeholder={t("username.hint", { min: AUTH.usernameLength.min, max: AUTH.usernameLength.max })}
          autoFocus
          disabled={submitting}
        />
      </label>
      <ToggleOption checked={includePassword} onChange={setIncludePassword} disabled={submitting}>
        {t("form.oidc_sign_up.set_password")}
      </ToggleOption>
      <p className="field-hint">{t("form.oidc_sign_up.set_password_hint")}</p>
      {includePassword && <NewPasswordFields newPassword={newPassword} disabled={submitting} />}
      <button type="submit" className="btn btn-primary" disabled={submitting || !ready}>
        {submitting ? t("form.oidc_sign_up.signing_up") : t("form.oidc_sign_up.button")}
      </button>
      {error && <p className="api-key-error" role="alert">{error}</p>}
    </form>
  );
}

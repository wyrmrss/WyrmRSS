import { type SubmitEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { register } from "../../api/auth";
import { useNewPassword } from "../../hooks/useNewPassword";
import { AUTH } from "../../utils/constants";
import { errorMessage, throwApiError } from "../../utils/error";
import { NewPasswordFields } from "./NewPasswordFields";

/** Creates an account with a username and password, then signs in. */
export function SignUpForm() {
  const { t } = useTranslation();
  const [username, setUsername] = useState("");
  const newPassword = useNewPassword();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const response = await register({ username, password: newPassword.password });
      if (response.ok) {
        // Signed in now: reload to start the app with the new session.
        window.location.reload();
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

  const ready = username.trim() !== "" && newPassword.ready;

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
      <NewPasswordFields newPassword={newPassword} disabled={submitting} />
      <button type="submit" className="btn btn-primary" disabled={submitting || !ready}>
        {submitting ? t("form.sign_up.signing_up") : t("form.sign_up.button")}
      </button>
      {error && <p className="api-key-error" role="alert">{error}</p>}
    </form>
  );
}

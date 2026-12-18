import { type SubmitEvent, useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useNewPassword } from "../../hooks/useNewPassword";
import { useTheme } from "../../hooks/useTheme";
import { startOidcLink } from "../../api/auth";
import { setupInstance } from "../../api/instance";
import { fetchAuthStatus } from "../../utils/auth";
import { AUTH } from "../../utils/constants";
import { errorMessage } from "../../utils/error";
import { NewPasswordFields } from "./NewPasswordFields";

export function SetupScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("admin");
  const newPassword = useNewPassword();
  const [oidcEnabled, setOidcEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void fetchAuthStatus().then((status) => {
      if (status) setOidcEnabled(status.methods.includes("oidc"));
    });
  }, []);

  const ready = token.trim() !== "" && username.trim() !== "" && newPassword.ready;

  async function createAccount(linkOidc: boolean) {
    setSubmitting(true);
    setError(null);
    try {
      await setupInstance({ token, username, password: newPassword.password });
      // Signed in now: reload so SetupGate sees the finished setup, or continue to OIDC.
      if (linkOidc) startOidcLink();
      else window.location.reload();
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
    }
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (ready && !submitting) void createAccount(false);
  }

  return (
    <div className="api-key-gate">
      <form className="api-key-form" onSubmit={handleSubmit}>
        <img
          className="setup-logo"
          src={theme === "light" ? "/l-o-dark.svg" : "/l-o-light.svg"}
          alt="Wyrm-RSS"
        />
        <h2 className="setup-title">{t("form.setup.title")}</h2>
        <p>{t("form.setup.intro")}</p>

        <label className="setup-field">
          {t("form.setup.token")}
          <input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            autoFocus
          />
          <small><Trans i18nKey="form.setup.token_hint" components={{ code: <code /> }} /></small>
        </label>

        <label className="setup-field">
          {t("username.label")}
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            placeholder={t("username.hint", { min: AUTH.usernameLength.min, max: AUTH.usernameLength.max })}
          />
        </label>

        <NewPasswordFields newPassword={newPassword} />

        <p className="setup-note">{t("form.setup.note")}</p>
        {error && <p className="api-key-error" role="alert">{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={!ready || submitting}>
          {submitting ? t("form.setup.creating") : t("form.setup.create")}
        </button>
        {oidcEnabled && (
          <button
            type="button"
            className="btn"
            disabled={!ready || submitting}
            onClick={() => void createAccount(true)}
          >
            {t("form.setup.create_and_link_oidc")}
          </button>
        )}
      </form>
    </div>
  );
}

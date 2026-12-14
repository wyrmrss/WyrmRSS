import { type SubmitEvent, useState } from "react";
import { login } from "../../api/auth";
import { useDemoMode } from "../../hooks/useSettings";
import { ENDPOINTS } from "../../utils/api";
import { AUTH } from "../../utils/constants";
import { ApiError, throwApiError } from "../../utils/error";
import { PasswordInput } from "../common/PasswordInput";

interface SignInFormProps {
  passwordEnabled: boolean;
  oidcEnabled: boolean;
  /** Message for an `auth_error` the server redirected back with. */
  callbackError: string | null;
}

/** Signs in with a username and password, or with OpenID Connect. */
export function SignInForm({ passwordEnabled, oidcEnabled, callbackError }: SignInFormProps) {
  const demoMode = useDemoMode();
  const [username, setUsername] = useState(demoMode ? AUTH.demoUsername : "");
  const [password, setPassword] = useState(demoMode ? AUTH.demoPassword : "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(callbackError);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const response = await login({ username, password });
      if (response.ok) {
        // Signed in now: reload to start the app with the new session.
        window.location.reload();
        return;
      }
      await throwApiError(response);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");
    }
    setSubmitting(false);
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    void submit();
  }

  const ready = username.trim() !== "" && password !== "";
  const returnTo = location.pathname + location.search + location.hash;
  const oidcHref = `${ENDPOINTS.auth.oidcLogin()}?${new URLSearchParams({ return_to: returnTo })}`;

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {passwordEnabled && (
        <>
          <label className="setup-field">
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
              disabled={submitting}
            />
          </label>
          <label className="setup-field">
            Password
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={submitting}
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={submitting || !ready}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </>
      )}
      {oidcEnabled && (
        <button
          type="button"
          className={passwordEnabled ? "btn" : "btn btn-primary"}
          disabled={submitting || demoMode}
          title={demoMode ? "Unavailable in demo" : undefined}
          onClick={() => window.location.assign(oidcHref)}
        >
          Sign in with OpenID Connect
        </button>
      )}
      {error && <p className="api-key-error" role="alert">{error}</p>}
    </form>
  );
}

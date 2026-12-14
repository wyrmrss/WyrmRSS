import { type SubmitEvent, useState } from "react";
import { register } from "../../api/auth";
import { useNewPassword } from "../../hooks/useNewPassword";
import { AUTH } from "../../utils/constants";
import { ApiError, throwApiError } from "../../utils/error";
import { NewPasswordFields } from "./NewPasswordFields";

/** Creates an account with a username and password, then signs in. */
export function SignUpForm() {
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
      setError(e instanceof ApiError ? e.message : "Unable to reach the server. Please try again.");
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
        Username
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          placeholder={`${AUTH.usernameLength.min} to ${AUTH.usernameLength.max} letters, digits or _`}
          autoFocus
          disabled={submitting}
        />
      </label>
      <NewPasswordFields newPassword={newPassword} disabled={submitting} />
      <button type="submit" className="btn btn-primary" disabled={submitting || !ready}>
        {submitting ? "Signing up…" : "Sign up"}
      </button>
      {error && <p className="api-key-error" role="alert">{error}</p>}
    </form>
  );
}

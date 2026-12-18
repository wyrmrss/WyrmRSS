import { type SubmitEvent, useContext, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { startOidcLink } from "../../api/auth";
import { AuthContext } from "../../context/AuthContext";
import { useAccount, useDeleteAccount, useUpdatePassword } from "../../hooks/useAccount";
import { useNewPassword } from "../../hooks/useNewPassword";
import type { AccountResponse } from "../../types/AccountResponse";
import { AUTH } from "../../utils/constants";
import { errorMessage } from "../../utils/error";
import { PasswordInput } from "../common/PasswordInput";

function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const { t } = useTranslation();
  const { mutate, isPending, error, isSuccess, reset } = useUpdatePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const newPassword = useNewPassword();

  const ready = (!hasPassword || currentPassword !== "") && newPassword.ready;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ready || isPending) return;
    mutate(
      { current_password: hasPassword ? currentPassword : undefined, new_password: newPassword.password },
      {
        onSuccess: () => {
          setCurrentPassword("");
          newPassword.clear();
        },
      },
    );
  }

  return (
    <form className="settings-section account-form" onSubmit={handleSubmit} onChange={() => isSuccess && reset()}>
      <h2 className="settings-section-title">
        {hasPassword ? t("settings.account.change_password.title") : t("settings.account.set_password.title")}
      </h2>
      {!hasPassword && <p className="settings-hint">{t("settings.account.set_password.hint")}</p>}
      {hasPassword && (
        <div className="settings-field">
          <label>{t("password.current")}</label>
          <PasswordInput
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>
      )}
      <div className="settings-field">
        <label>{t("password.new")}</label>
        <PasswordInput
          value={newPassword.password}
          onChange={(e) => newPassword.setPassword(e.target.value)}
          autoComplete="new-password"
          placeholder={t("password.min_length", { count: AUTH.minPasswordLength })}
        />
      </div>
      <div className="settings-field">
        <label>{t("password.confirm_new")}</label>
        <PasswordInput
          value={newPassword.confirm}
          onChange={(e) => newPassword.setConfirm(e.target.value)}
          autoComplete="new-password"
          aria-invalid={newPassword.showMismatch}
        />
      </div>
      <div className="settings-form-actions">
        <button type="submit" className="btn btn-primary" disabled={!ready || isPending}>
          {isPending
            ? t("common.saving")
            : hasPassword
              ? t("settings.account.change_password.button")
              : t("settings.account.set_password.button")}
        </button>
      </div>
      <div className="account-form-status">
        {newPassword.showMismatch && <p className="settings-status settings-status-err">{t("password.mismatch")}</p>}
        {error && <p className="settings-status settings-status-err" role="alert">{errorMessage(error)}</p>}
        {isSuccess && <p className="settings-status settings-status-ok">{t("password.saved")}</p>}
      </div>
    </form>
  );
}

function DeleteAccountForm({ account }: { account: AccountResponse }) {
  const { t } = useTranslation();
  const { mutate, isPending, error } = useDeleteAccount();
  const [confirmation, setConfirmation] = useState("");

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (confirmation === "" || isPending) return;
    const body = account.has_password ? { password: confirmation } : { username: confirmation };
    // Go home to land on the sign-in screen, the response already cleared the session cookie.
    mutate(body, { onSuccess: () => window.location.assign("/") });
  }

  return (
    <form className="settings-section account-form" onSubmit={handleSubmit}>
      <h2 className="settings-section-title">{t("settings.account.delete.title")}</h2>
      <p className="settings-hint">
        {t("settings.account.delete.hint")}
        <br />
        {t("settings.account.delete.export_hint")}
        <br />
        {t("common.cant_be_undone")}
      </p>
      <div className="settings-field">
        <label>
          {account.has_password
            ? t("settings.account.delete.password")
            : t("settings.account.delete.type_to_confirm", { username: account.username })}
        </label>
        <input
          type={account.has_password ? "password" : "text"}
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          autoComplete={account.has_password ? "current-password" : "off"}
        />
      </div>
      <div className="settings-form-actions">
        <button type="submit" className="btn" disabled={confirmation === "" || isPending}>
          {isPending ? t("common.deleting") : t("settings.account.delete.button")}
        </button>
      </div>
      <div className="account-form-status">
        {error && <p className="settings-status settings-status-err" role="alert">{errorMessage(error)}</p>}
      </div>
    </form>
  );
}

function OidcLink({ linked }: { linked: boolean }) {
  const { t } = useTranslation();
  const { linkError } = useContext(AuthContext);

  return (
    <div className="settings-section account-form">
      <h2 className="settings-section-title">{t("settings.account.oidc.title")}</h2>
      <p className="settings-hint">
        {linked ? t("settings.account.oidc.linked_hint") : t("settings.account.oidc.unlinked_hint")}
      </p>
      <div className="settings-form-actions">
        <button
          type="button"
          className="btn"
          onClick={() => startOidcLink("/settings?tab=account")}
        >
          {linked ? t("settings.account.oidc.link_different") : t("settings.account.oidc.link")}
        </button>
      </div>
      <div className="account-form-status">
        {linkError && <p className="settings-status settings-status-err" role="alert">{linkError}</p>}
      </div>
    </div>
  );
}

export function Account() {
  const { t } = useTranslation();
  const { signOut, methods } = useContext(AuthContext);
  const { data: account, isLoading } = useAccount();
  const [signOutError, setSignOutError] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError(false);
    try {
      await signOut();
    } catch {
      setSignOutError(true);
      setSigningOut(false);
    }
  }

  if (isLoading) return <div className="pane-empty">{t("common.loading")}</div>;

  return (
    <section className="settings-section">
      <h2 className="settings-section-title">{t("settings.account.title")}</h2>
      {account && (
        <p className="account-signed-in">
          <Trans
            i18nKey={account.is_admin ? "settings.account.signed_in_as_admin" : "settings.account.signed_in_as"}
            values={{ username: account.username }}
            components={{ strong: <strong /> }}
          />
        </p>
      )}
      <div className="settings-form-actions">
        <button className="btn" disabled={signingOut} onClick={handleSignOut}>
          {signingOut ? t("settings.account.signing_out") : t("settings.account.sign_out")}
        </button>
        {signOutError && <span className="settings-status settings-status-err" role="alert">{t("settings.account.sign_out_failed")}</span>}
      </div>

      {account && <PasswordForm hasPassword={account.has_password} />}
      {account && methods.includes("oidc") && <OidcLink linked={account.oidc_linked} />}
      {account && <DeleteAccountForm account={account} />}
    </section>
  );
}

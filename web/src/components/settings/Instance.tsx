import { type SubmitEvent, useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { isTauri } from "@tauri-apps/api/core";
import { AuthContext } from "../../context/AuthContext";
import { ConfirmPanel } from "../common/ConfirmPanel";
import { SegmentedControl } from "../common/SegmentedControl";
import { useLocalInstance, useUpdateLocalInstance } from "../../hooks/useLocalInstance";
import type { LocalInstanceResponse } from "../../types/LocalInstanceResponse";
import { ApiError } from "../../utils/error";

function LocalInstanceForm({ initial }: { initial: LocalInstanceResponse }) {
  const { t } = useTranslation();
  const [registrationMode, setRegistrationMode] = useState(initial.registration_mode);
  const [pollInterval, setPollInterval] = useState(String(initial.feed_poll_interval_secs));
  const [manualPollInterval, setManualPollInterval] = useState(String(initial.manual_poll_interval_secs));
  const [httpTimeout, setHttpTimeout] = useState(String(initial.http_timeout_secs));
  const [connectTimeout, setConnectTimeout] = useState(String(initial.http_connect_timeout_secs));
  const [retries, setRetries] = useState(String(initial.http_retries));
  const [userAgent, setUserAgent] = useState(initial.http_user_agent ?? "");
  const [allowPrivateAddresses, setAllowPrivateAddresses] = useState(initial.allow_private_addresses ?? false);
  const [allowPasswordLogin, setAllowPasswordLogin] = useState(initial.allow_password_login);
  const update = useUpdateLocalInstance();
  const { methods } = useContext(AuthContext);
  const oidcConfigured = methods.includes("oidc");
  // Desktop is single-user, so registration and sign-in methods don't apply there.
  const isDesktop = isTauri();
  // Turning password login off needs an OpenID Connect sign-in from the last few minutes.
  const needsOidcSignIn = update.error instanceof ApiError && update.error.code === "auth.recent_sign_in_required";

  const [confirmingPasswordLogin, setConfirmingPasswordLogin] = useState(false);

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (initial.allow_password_login && !allowPasswordLogin) {
      setConfirmingPasswordLogin(true);
      return;
    }
    save();
  }

  function save() {
    setConfirmingPasswordLogin(false);
    update.mutate({
      registration_mode: isDesktop ? undefined : registrationMode,
      feed_poll_interval_secs: parseInt(pollInterval),
      manual_poll_interval_secs: parseInt(manualPollInterval),
      http_timeout_secs: parseInt(httpTimeout),
      http_connect_timeout_secs: parseInt(connectTimeout),
      http_retries: parseInt(retries),
      http_user_agent: userAgent.trim() || null,
      allow_private_addresses: allowPrivateAddresses,
      allow_password_login: isDesktop ? undefined : allowPasswordLogin,
    });
  }

  return (
    <form className="settings-section" onSubmit={handleSubmit}>
      {!isDesktop && (
        <>
          <h2 className="settings-section-title">{t("settings.instance.registration.title")}</h2>
          <div className="settings-field">
            <label>{t("settings.instance.registration.sign_up")}</label>
            <SegmentedControl
              value={registrationMode}
              onChange={setRegistrationMode}
              options={[
                { value: "closed", label: t("settings.instance.registration.closed") },
                { value: "open", label: t("settings.instance.registration.open") },
              ]}
            />
          </div>
          <p className="settings-hint">
            {registrationMode !== "open"
              ? t("settings.instance.registration.closed_hint")
              : oidcConfigured && !allowPasswordLogin
                ? t("settings.instance.registration.open_oidc_hint")
                : t("settings.instance.registration.open_hint")}
          </p>
          <h2 className="settings-section-title">{t("settings.instance.sign_in.title")}</h2>
          <div className="settings-field">
            <label>{t("settings.instance.sign_in.allow_password_login")}</label>
            <input
              type="checkbox"
              checked={allowPasswordLogin}
              disabled={!oidcConfigured}
              onChange={(e) => {
                setAllowPasswordLogin(e.target.checked);
                setConfirmingPasswordLogin(false);
              }}
            />
          </div>
          <p className="settings-hint">
            {!oidcConfigured
              ? t("settings.instance.sign_in.oidc_required_hint")
              : allowPasswordLogin
                ? t("settings.instance.sign_in.password_or_oidc_hint")
                : t("settings.instance.sign_in.oidc_only_hint")}
          </p>
        </>
      )}

      <h2 className="settings-section-title">{t("settings.instance.polling.title")}</h2>
      <div className="settings-field">
        <label>{t("settings.instance.polling.poll_interval")}</label>
        <input type="number" min={60} value={pollInterval} onChange={(e) => setPollInterval(e.target.value)} required />
      </div>
      <div className="settings-field">
        <label>{t("settings.instance.polling.manual_refresh_limit")}</label>
        <input type="number" min={0} value={manualPollInterval} onChange={(e) => setManualPollInterval(e.target.value)} required />
      </div>
      <p className="settings-hint">{t("settings.instance.polling.manual_refresh_hint")}</p>

      <h2 className="settings-section-title">{t("settings.instance.http.title")}</h2>
      <div className="settings-field">
        <label>{t("settings.instance.http.allow_private_addresses")}</label>
        <input
          type="checkbox"
          checked={allowPrivateAddresses}
          onChange={(e) => setAllowPrivateAddresses(e.target.checked)}
        />
      </div>
      <p className="settings-hint">
        {t("settings.instance.http.private_addresses_hint")}
        <br />
        {t("settings.instance.http.private_addresses_warning")}
      </p>
      <div className="settings-field">
        <label>{t("settings.instance.http.timeout")}</label>
        <input type="number" min={1} value={httpTimeout} onChange={(e) => setHttpTimeout(e.target.value)} required />
      </div>
      <div className="settings-field">
        <label>{t("settings.instance.http.connect_timeout")}</label>
        <input type="number" min={1} value={connectTimeout} onChange={(e) => setConnectTimeout(e.target.value)} required />
      </div>
      <div className="settings-field">
        <label>{t("settings.instance.http.retries")}</label>
        <input type="number" min={0} value={retries} onChange={(e) => setRetries(e.target.value)} required />
      </div>
      <div className="settings-field">
        <label>{t("settings.instance.http.user_agent")}</label>
        <input
          type="text"
          value={userAgent}
          onChange={(e) => setUserAgent(e.target.value)}
          placeholder={t("settings.instance.http.user_agent_default")}
        />
      </div>

      <div className="settings-form-actions">
        <button className="btn btn-primary" type="submit" disabled={update.isPending}>
          {update.isPending ? t("common.saving") : t("common.save")}
        </button>
        {update.isSuccess && <span className="settings-status settings-status-ok">{t("common.saved")}</span>}
      </div>
      {confirmingPasswordLogin && (
        <ConfirmPanel
          message={t("settings.instance.sign_in.confirm_turn_off")}
          confirmLabel={t("settings.instance.sign_in.turn_off_password_login")}
          pending={update.isPending}
          onConfirm={save}
          onCancel={() => setConfirmingPasswordLogin(false)}
        />
      )}
      {update.isError && (
        <p className="settings-status settings-status-err">
          {needsOidcSignIn
            ? t("settings.instance.sign_in.sign_in_again_error")
            : t("common.save_failed")}
        </p>
      )}
      <p className="settings-hint">{t("settings.hints.take_effect_immediately")}</p>
    </form>
  );
}

export function Instance() {
  const { data } = useLocalInstance();
  if (!data) return null;
  return <LocalInstanceForm initial={data} />;
}

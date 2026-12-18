import { useTranslation } from "react-i18next";
import type { NewPassword } from "../../hooks/useNewPassword";
import { AUTH } from "../../utils/constants";
import { PasswordInput } from "../common/PasswordInput";

/** Password and confirm fields for the setup and sign-up screens. */
export function NewPasswordFields({ newPassword, disabled }: { newPassword: NewPassword; disabled?: boolean }) {
  const { t } = useTranslation();

  return (
    <>
      <label className="setup-field">
        {t("password.label")}
        <PasswordInput
          value={newPassword.password}
          onChange={(e) => newPassword.setPassword(e.target.value)}
          autoComplete="new-password"
          placeholder={t("password.min_length", { count: AUTH.minPasswordLength })}
          disabled={disabled}
        />
      </label>

      <label className="setup-field">
        {t("password.confirm")}
        <PasswordInput
          value={newPassword.confirm}
          onChange={(e) => newPassword.setConfirm(e.target.value)}
          autoComplete="new-password"
          aria-invalid={newPassword.showMismatch}
          disabled={disabled}
        />
      </label>

      {newPassword.showMismatch && <p className="api-key-error">{t("password.mismatch")}</p>}
    </>
  );
}

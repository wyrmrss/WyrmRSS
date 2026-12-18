import { type ComponentProps, useState } from "react";
import { useTranslation } from "react-i18next";
import { TbEye, TbEyeOff } from "react-icons/tb";

/** Password input with a show/hide toggle. */
export function PasswordInput(props: Omit<ComponentProps<"input">, "type">) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const toggleLabel = visible ? t("password.hide_password") : t("password.show_password");

  return (
    <div className="password-input">
      <input {...props} type={visible ? "text" : "password"} />
      <button
        type="button"
        className="password-input-toggle"
        onClick={() => setVisible((v) => !v)}
        title={toggleLabel}
        aria-label={toggleLabel}
      >
        {visible ? <TbEyeOff /> : <TbEye />}
      </button>
    </div>
  );
}

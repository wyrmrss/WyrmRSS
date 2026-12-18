import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocalInstance } from "../../hooks/useLocalInstance";
import { useTheme } from "../../hooks/useTheme";
import type { AuthMethod } from "../../types/AuthMethod";
import { OidcSignUpForm } from "./OidcSignUpForm";
import { SignInForm } from "./SignInForm";
import { SignUpForm } from "./SignUpForm";

type AuthView = "signIn" | "signUp" | "oidcSignUp";

interface SignInScreenProps {
  methods: AuthMethod[];
  /** Message for an `auth_error` the server redirected back with. */
  callbackError: string | null;
}

export function SignInScreen({ methods, callbackError }: SignInScreenProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data: instance } = useLocalInstance();
  const [view, setView] = useState<AuthView>("signIn");
  // Shown until the user switches view, so it doesn't come back with the sign-in form.
  const [pendingCallbackError, setPendingCallbackError] = useState(callbackError);

  function switchView(nextView: AuthView) {
    setView(nextView);
    setPendingCallbackError(null);
  }

  const passwordEnabled = methods.includes("password");
  const oidcEnabled = methods.includes("oidc");
  // Without password login, sign-up still works through OpenID Connect.
  const registrationOpen = instance?.registration_mode === "open";

  return (
    <div className="api-key-gate">
      <div className="api-key-form">
        <img
          className="setup-logo"
          src={theme === "light" ? "/l-o-dark.svg" : "/l-o-light.svg"}
          alt="Wyrm-RSS"
        />
        {view === "signIn" && (
          <SignInForm passwordEnabled={passwordEnabled} oidcEnabled={oidcEnabled} callbackError={pendingCallbackError} />
        )}
        {view === "signUp" && <SignUpForm />}
        {view === "oidcSignUp" && <OidcSignUpForm />}
        {view !== "signIn" ? (
          <button type="button" className="link-button" onClick={() => switchView("signIn")}>
            {t("form.sign_up.sign_in_button")}
          </button>
        ) : (
          registrationOpen && (
            <>
              {passwordEnabled && (
                <button type="button" className="link-button" onClick={() => switchView("signUp")}>
                  {t("form.sign_in.sign_up_button")}
                </button>
              )}
              {oidcEnabled && (
                <button type="button" className="link-button" onClick={() => switchView("oidcSignUp")}>
                  {t("form.sign_in.oidc_sign_up_button")}
                </button>
              )}
            </>
          )
        )}
      </div>
    </div>
  );
}

import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { isTauri } from "@tauri-apps/api/core";
import { AuthContext } from "../context/AuthContext";
import { Account } from "../components/settings/Account";
import { Appearance } from "../components/settings/Appearance";
import { Credentials } from "../components/settings/Credentials";
import { Feeds } from "../components/settings/Feeds";
import { Folders } from "../components/settings/Folders";
import { General } from "../components/settings/General";
import { Instance } from "../components/settings/Instance";
import { Integrations } from "../components/settings/Integrations";
import { Opml } from "../components/settings/Opml";
import { Shortcuts } from "../components/settings/Shortcuts";
import { Users } from "../components/settings/Users";
import { Webhooks } from "../components/settings/Webhooks";
import { useAccount } from "../hooks/useAccount";
import { useIsMobile } from "../hooks/useIsMobile";
import { version } from "../../package.json";

type Tab =
  | "general"
  | "appearance"
  | "shortcuts"
  | "feeds"
  | "integrations"
  | "credentials"
  | "folders"
  | "webhooks"
  | "opml"
  | "account"
  | "instance"
  | "users";

export function SettingsPage() {
  const { t } = useTranslation();
  // `?tab=account` opens the account section, e.g. after linking OIDC.
  const [selectedTab, setTab] = useState<Tab>(() =>
    new URLSearchParams(location.search).get("tab") === "account" ? "account" : "general",
  );
  const isMobile = useIsMobile();
  const { signedIn } = useContext(AuthContext);
  // Desktop is signed in through its key and has no account to manage.
  const showAccount = signedIn && !isTauri();
  const { data: account } = useAccount();
  // Desktop acts as user 1, an admin, so it gets the tab too.
  const showAdmin = account?.is_admin === true;
  // Desktop has a single user, so there's no one to manage.
  const showUsers = showAdmin && !isTauri();
  // After demoting yourself, an open admin tab falls back to General.
  const tab = !showAdmin && (selectedTab === "instance" || selectedTab === "users") ? "general" : selectedTab;

  return (
    <div className="settings-page">
      <div className="settings-tabs">
        <button
          className={`settings-tab${tab === "general" ? " active" : ""}`}
          onClick={() => setTab("general")}
        >
          {t("settings.tabs.general")}
        </button>
        <button
          className={`settings-tab${tab === "appearance" ? " active" : ""}`}
          onClick={() => setTab("appearance")}
        >
          {t("settings.tabs.appearance")}
        </button>
        {!isMobile && (
          <button
            className={`settings-tab${tab === "shortcuts" ? " active" : ""}`}
            onClick={() => setTab("shortcuts")}
          >
            {t("settings.tabs.shortcuts")}
          </button>
        )}
        <button
          className={`settings-tab${tab === "feeds" ? " active" : ""}`}
          onClick={() => setTab("feeds")}
        >
          {t("settings.tabs.feeds")}
        </button>
        <button
          className={`settings-tab${tab === "integrations" ? " active" : ""}`}
          onClick={() => setTab("integrations")}
        >
          {t("settings.tabs.integrations")}
        </button>
        <button
          className={`settings-tab${tab === "credentials" ? " active" : ""}`}
          onClick={() => setTab("credentials")}
        >
          {t("settings.tabs.credentials")}
        </button>
        <button
          className={`settings-tab${tab === "folders" ? " active" : ""}`}
          onClick={() => setTab("folders")}
        >
          {t("settings.tabs.folders")}
        </button>
        <button
          className={`settings-tab${tab === "webhooks" ? " active" : ""}`}
          onClick={() => setTab("webhooks")}
        >
          {t("settings.tabs.webhooks")}
        </button>
        <button
          className={`settings-tab${tab === "opml" ? " active" : ""}`}
          onClick={() => setTab("opml")}
        >
          {t("settings.tabs.opml")}
        </button>
        {showAccount && (
          <button
            className={`settings-tab${tab === "account" ? " active" : ""}`}
            onClick={() => setTab("account")}
          >
            {t("settings.tabs.account")}
          </button>
        )}
        {showAdmin && (
          <>
            <div className="settings-tab-group">{t("settings.tabs.admin")}</div>
            <button
              className={`settings-tab${tab === "instance" ? " active" : ""}`}
              onClick={() => setTab("instance")}
            >
              {t("settings.tabs.instance")}
            </button>
            {showUsers && (
              <button
                className={`settings-tab${tab === "users" ? " active" : ""}`}
                onClick={() => setTab("users")}
              >
                {t("settings.tabs.users")}
              </button>
            )}
          </>
        )}
      </div>

      <div className="settings-content">
        {tab === "general" && <General />}
        {tab === "appearance" && <Appearance />}
        {tab === "shortcuts" && !isMobile && <Shortcuts />}
        {tab === "feeds" && <Feeds />}
        {tab === "integrations" && <Integrations />}
        {tab === "credentials" && <Credentials />}
        {tab === "folders" && <Folders />}
        {tab === "webhooks" && <Webhooks />}
        {tab === "opml" && <Opml />}
        {tab === "account" && showAccount && <Account />}
        {tab === "instance" && showAdmin && <Instance />}
        {tab === "users" && showUsers && <Users />}
        <div className="settings-app-version">v{version}</div>
      </div>
    </div>
  );
}

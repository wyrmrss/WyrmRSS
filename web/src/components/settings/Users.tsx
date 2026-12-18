import { useState } from "react";
import { useTranslation } from "react-i18next";
import { formatLocale } from "../../i18n";
import { TbShieldDown, TbShieldUp, TbTrash } from "react-icons/tb";
import { useAccount } from "../../hooks/useAccount";
import { useAdminUsers, useDeleteUser, useUpdateUser } from "../../hooks/useAdminUsers";
import type { AccountResponse } from "../../types/AccountResponse";
import { errorMessage } from "../../utils/error";
import { ConfirmPanel } from "../common/ConfirmPanel";

function formatJoined(iso: string, language: string): string {
  return new Date(iso).toLocaleDateString(language, { month: "short", day: "numeric", year: "numeric" });
}

type Confirming = "delete" | "demote-self" | null;

function UserRow({ user, isSelf, isOnlyAdmin }: { user: AccountResponse; isSelf: boolean; isOnlyAdmin: boolean }) {
  const { t } = useTranslation();
  const [confirming, setConfirming] = useState<Confirming>(null);
  const update = useUpdateUser();
  const remove = useDeleteUser();
  const error = update.error ?? remove.error;
  // The server refuses it too, this only explains why up front.
  const cantDemote = isSelf && isOnlyAdmin;

  const signInMethods = [];
  if (user.has_password) signInMethods.push(t("settings.users.password_sign_in"));
  if (user.oidc_linked) signInMethods.push("OIDC");

  function setAdmin(isAdmin: boolean) {
    update.mutate({ id: user.id, isAdmin }, { onSuccess: () => setConfirming(null) });
  }

  function handleDemote() {
    if (cantDemote) return;
    if (isSelf) setConfirming("demote-self");
    else setAdmin(false);
  }

  return (
    <>
      <div className={`settings-table-row${confirming ? " editing" : ""}`}>
        <span className="settings-table-title" title={user.username}>
          {user.username}
          {isSelf && <span className="users-self"> {t("settings.users.you")}</span>}
        </span>
        <span className="settings-table-badge">
          <span className="user-role">
            {user.is_admin ? t("settings.users.roles.admin") : t("settings.users.roles.user")}
          </span>
        </span>
        <span className="settings-table-url">{signInMethods.join(" · ")}</span>
        <span className="settings-table-meta">{formatJoined(user.created_at, formatLocale())}</span>
        <div className="settings-table-actions">
          {user.is_admin ? (
            <button
              className={`settings-table-btn${cantDemote ? " users-btn-unavailable" : ""}`}
              onClick={handleDemote}
              aria-disabled={cantDemote}
              title={cantDemote ? t("settings.users.only_admin") : t("settings.users.remove_admin")}
            >
              <TbShieldDown />
            </button>
          ) : (
            <button className="settings-table-btn" onClick={() => setAdmin(true)} title={t("settings.users.make_admin")}>
              <TbShieldUp />
            </button>
          )}
          {/* You delete your own account from the Account section. */}
          {!isSelf && (
            <button
              className={`settings-table-btn settings-table-btn-delete${confirming === "delete" ? " active" : ""}`}
              onClick={() => setConfirming((c) => (c === "delete" ? null : "delete"))}
              title={t("common.delete")}
            >
              <TbTrash />
            </button>
          )}
        </div>
      </div>
      {confirming === "delete" && (
        <ConfirmPanel
          message={`${t("settings.users.confirm_delete", { username: user.username })} ${t("common.cant_be_undone")}`}
          confirmLabel={remove.isPending ? t("common.deleting") : t("common.delete")}
          pending={remove.isPending}
          onConfirm={() => remove.mutate(user.id)}
          onCancel={() => setConfirming(null)}
        />
      )}
      {confirming === "demote-self" && (
        <div className="settings-table-edit users-confirm">
          <p>{t("settings.users.confirm_demote_self")}</p>
          <div className="settings-form-actions">
            <button className="btn btn-primary" onClick={() => setAdmin(false)} disabled={update.isPending}>
              {t("settings.users.remove_admin")}
            </button>
            <button className="btn btn-ghost" onClick={() => setConfirming(null)}>
              {t("common.cancel")}
            </button>
          </div>
        </div>
      )}
      {error && (
        <div className="settings-table-edit">
          <span className="settings-status settings-status-err" role="alert">
            {errorMessage(error)}
          </span>
        </div>
      )}
    </>
  );
}

export function Users() {
  const { t } = useTranslation();
  const { data: users, isLoading } = useAdminUsers();
  const { data: account } = useAccount();
  const [search, setSearch] = useState("");

  if (isLoading) return <div className="pane-empty">{t("common.loading")}</div>;

  const adminCount = (users ?? []).filter((u) => u.is_admin).length;
  const query = search.toLowerCase();
  const filtered = (users ?? []).filter((u) => u.username.includes(query));

  return (
    <div className="settings-table-wrap">
      <div className="settings-table-toolbar">
        <input
          className="settings-table-search"
          placeholder={t("search.users.placeholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="settings-table users-table">
        <div className="settings-table-header">
          <span className="settings-table-title">{t("settings.users.columns.username")}</span>
          <span className="settings-table-badge">{t("settings.users.columns.role")}</span>
          <span className="settings-table-url">{t("settings.users.columns.sign_in")}</span>
          <span className="settings-table-meta">{t("settings.users.columns.joined")}</span>
          <span className="settings-table-actions" />
        </div>
        {filtered.map((user) => (
          <UserRow key={user.id} user={user} isSelf={user.id === account?.id} isOnlyAdmin={adminCount === 1} />
        ))}
        {filtered.length === 0 && <div className="pane-empty">{t("search.users.no_match")}</div>}
      </div>
    </div>
  );
}

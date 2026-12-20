use std::fmt;

/// Fixed name the frontend translates as `error.<code>`. Unlike the message, it never gets
/// reworded.
#[derive(Clone, Copy, Debug, serde::Serialize, ts_rs::TS)]
#[ts(export)]
pub enum WyrmErrorCode {
    // Auth
    /// A non-admin called an admin-only endpoint.
    #[serde(rename = "auth.admin_required")]
    AdminRequired,
    /// An admin tried to delete their own account from the user list.
    #[serde(rename = "auth.cannot_delete_self")]
    CannotDeleteSelf,
    /// The CSRF header is missing or the Origin doesn't match `public_url`.
    #[serde(rename = "auth.csrf_check_failed")]
    CsrfCheckFailed,
    /// Wrong username or password at sign-in.
    #[serde(rename = "auth.invalid_credentials")]
    InvalidCredentials,
    /// Wrong token on the setup screen.
    #[serde(rename = "auth.invalid_setup_token")]
    InvalidSetupToken,
    /// The change needs a sign-in from the last few minutes.
    #[serde(rename = "auth.recent_sign_in_required")]
    RecentSignInRequired,
    /// Sign-up while registration is closed.
    #[serde(rename = "auth.registration_closed")]
    RegistrationClosed,
    /// User needs to sign-in.
    #[serde(rename = "auth.sign_in_required")]
    SignInRequired,
    /// Another account already has this username.
    #[serde(rename = "auth.username_taken")]
    UsernameTaken,

    // Conflict
    /// A unique constraint was violated. This resource already exists.
    #[serde(rename = "conflict.already_exists")]
    AlreadyExists,
    /// Setup was already completed.
    #[serde(rename = "conflict.instance_already_set_up")]
    InstanceAlreadySetUp,
    /// The last admin can't lose the admin role or be deleted.
    #[serde(rename = "conflict.last_admin")]
    LastAdmin,
    /// The post is already in the archive.
    #[serde(rename = "conflict.post_already_archived")]
    PostAlreadyArchived,
    /// The key is already bound to another shortcut.
    #[serde(rename = "conflict.shortcut_key_taken")]
    ShortcutKeyTaken,

    // Feed
    /// The feed's server couldn't be reached.
    #[serde(rename = "feed.connection_failed")]
    FeedConnectionFailed,
    /// Fetching the feed failed for any other reason.
    #[serde(rename = "feed.fetch_failed")]
    FeedFetchFailed,
    /// The response isn't a valid RSS, Atom or JSON feed.
    #[serde(rename = "feed.invalid")]
    FeedInvalid,
    /// The page advertises an invalid feed URL.
    #[serde(rename = "feed.invalid_url")]
    FeedInvalidUrl,
    /// No feed at the URL or linked from the page.
    #[serde(rename = "feed.no_feed_found")]
    NoFeedFound,
    /// The URL resolves to a private address and the instance blocks those.
    #[serde(rename = "feed.private_address_blocked")]
    FeedPrivateAddressBlocked,
    /// The feed's server redirected a request that has a credential.
    #[serde(rename = "feed.redirect_with_credential")]
    FeedRedirectWithCredential,
    /// The response is larger than the size limit.
    #[serde(rename = "feed.too_large")]
    FeedTooLarge,
    /// The feed's server answered 401 or 403.
    #[serde(rename = "feed.unauthorized")]
    FeedUnauthorized,

    // Input
    /// The current password doesn't match.
    #[serde(rename = "input.current_password_incorrect")]
    CurrentPasswordIncorrect,
    /// Changing the password without the current one.
    #[serde(rename = "input.current_password_required")]
    CurrentPasswordRequired,
    /// A host credential without a secret.
    #[serde(rename = "input.empty_credential_secret")]
    EmptyCredentialSecret,
    /// A host credential without a username.
    #[serde(rename = "input.empty_credential_username")]
    EmptyCredentialUsername,
    /// A folder without a name.
    #[serde(rename = "input.empty_folder_name")]
    EmptyFolderName,
    /// An `rsshub://` URL without a route.
    #[serde(rename = "input.empty_rsshub_route")]
    EmptyRsshubRoute,
    /// A shortcut without a key.
    #[serde(rename = "input.empty_shortcut_key")]
    EmptyShortcutKey,
    /// A host credential header with an invalid name or value.
    #[serde(rename = "input.invalid_header")]
    InvalidHeader,
    /// A host credential with an invalid host.
    #[serde(rename = "input.invalid_host")]
    InvalidHost,
    /// The RSSHub instance isn't a plain HTTP(S) base URL.
    #[serde(rename = "input.invalid_rsshub_instance")]
    InvalidRsshubInstance,
    /// The RSSHub route can't be parsed.
    #[serde(rename = "input.invalid_rsshub_route")]
    InvalidRsshubRoute,
    /// The URL can't be parsed.
    #[serde(rename = "input.invalid_url")]
    InvalidUrl,
    /// The URL isn't HTTP(S).
    #[serde(rename = "input.invalid_url_scheme")]
    InvalidUrlScheme,
    /// The username breaks the length or character rules.
    #[serde(rename = "input.invalid_username")]
    InvalidUsername,
    /// The URL doesn't start with `rsshub://`.
    #[serde(rename = "input.not_rsshub_url")]
    NotRsshubUrl,
    /// The password typed to delete the account doesn't match.
    #[serde(rename = "input.password_incorrect")]
    PasswordIncorrect,
    /// Deleting an account without typing its password.
    #[serde(rename = "input.password_required")]
    PasswordRequired,
    /// The password is longer than the maximum.
    #[serde(rename = "input.password_too_long")]
    PasswordTooLong,
    /// The password is shorter than the minimum.
    #[serde(rename = "input.password_too_short")]
    PasswordTooShort,
    /// The new password is the same as the current one.
    #[serde(rename = "input.password_unchanged")]
    PasswordUnchanged,
    /// An `rsshub://` feed while no RSSHub instance is set.
    #[serde(rename = "input.rsshub_instance_not_set")]
    RsshubInstanceNotSet,
    /// The RSSHub route leads outside the RSSHub instance.
    #[serde(rename = "input.rsshub_route_outside_instance")]
    RsshubRouteOutsideInstance,
    /// The username typed to delete an account without a password doesn't match.
    #[serde(rename = "input.username_not_confirmed")]
    UsernameNotConfirmed,

    // OPML
    /// The uploaded file isn't valid OPML.
    #[serde(rename = "opml.invalid")]
    InvalidOpml,

    // Request
    /// The action is disabled on the demo instance.
    #[serde(rename = "request.demo_restricted")]
    DemoRestricted,
    /// Feeds were refreshed too recently to refresh again.
    #[serde(rename = "request.refresh_cooldown")]
    RefreshCooldown,

    // Webhook
    /// The webhook template doesn't render.
    #[serde(rename = "webhook.invalid_template")]
    InvalidWebhookTemplate,
}

/// Writes the variant's `rename` text, e.g. `feed.too_large`, the same string the API sends.
/// Used to save a code into a text column such as a feed's `last_error`.
impl fmt::Display for WyrmErrorCode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let value = serde_json::to_value(self).map_err(|_| fmt::Error)?;
        f.write_str(value.as_str().unwrap_or_default())
    }
}

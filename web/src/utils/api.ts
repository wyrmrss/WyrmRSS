import type { ListPostArchive } from "../types/ListPostArchive";
import type { ListPosts } from "../types/ListPosts";
import type { FeedId } from "../types/FeedId";
import type { PostId } from "../types/PostId";
import type { WebhookId } from "../types/WebhookId";
import type { FolderId } from "../types/FolderId";
import type { HostCredentialId } from "../types/HostCredentialId";
import type { ShortcutAction } from "../types/ShortcutAction";
import type { UserId } from "../types/UserId";

// Same-origin everywhere: behind nginx, or served by the desktop app's embedded backend.
const API_BASE = "/api/v1";

// Drops undefined params before building the query string,
// e.g. { page: "1", feed_id: undefined, search: "foo" } → "page=1&search=foo".
function buildUrl(base: string, params: Record<string, string | undefined>): string {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][]);
  return qs ? `${base}?${qs}` : base;
}

export const ENDPOINTS = {
  auth: {
    status: () => `${API_BASE}/auth/status`,
    login: () => `${API_BASE}/auth/login`,
    register: () => `${API_BASE}/auth/register`,
    oidcLogin: () => `${API_BASE}/auth/oidc/login`,
    logout: () => `${API_BASE}/auth/logout`,
  },
  instance: {
    get: () => `${API_BASE}/instance`,
    setup: () => `${API_BASE}/instance/setup`,
  },
  feeds: {
    list: () => `${API_BASE}/feeds`,
    create: () => `${API_BASE}/feeds`,
    get: (id: FeedId) => `${API_BASE}/feeds/${id}`,
    icon: (id: FeedId) => `${API_BASE}/feeds/${id}/icon`,
    update: (id: FeedId) => `${API_BASE}/feeds/${id}`,
    delete: (id: FeedId) => `${API_BASE}/feeds/${id}`,
    poll: () => `${API_BASE}/feeds/poll`,
  },
  posts: {
    list: ({ page, feed_id, folder_id, bookmarked, unread_only, search }: ListPosts) =>
      buildUrl(`${API_BASE}/posts`, {
        page,
        feed_id: feed_id !== undefined ? String(feed_id) : undefined,
        folder_id: folder_id !== undefined ? String(folder_id) : undefined,
        bookmarked: bookmarked ? "true" : undefined,
        unread_only: unread_only !== undefined ? String(unread_only) : undefined,
        search,
      }),

    get: (id: PostId) => `${API_BASE}/posts/${id}`,
    markRead: () => `${API_BASE}/posts/mark-read`,

    listArchived: ({ page, search }: ListPostArchive) =>
      buildUrl(`${API_BASE}/posts/archive`, { page, search }),

    getArchivedPost: (id: PostId) => `${API_BASE}/posts/archive/${id}`,
    update: (id: PostId) => `${API_BASE}/posts/${id}`,
    archive: (id: PostId) => `${API_BASE}/posts/archive/${id}`,
    unarchive: (id: PostId) => `${API_BASE}/posts/archive/${id}`,
  },
  folders: {
    list: () => `${API_BASE}/folders`,
    create: () => `${API_BASE}/folders`,
    update: (id: FolderId) => `${API_BASE}/folders/${id}`,
    delete: (id: FolderId) => `${API_BASE}/folders/${id}`,
  },
  admin: {
    instance: () => `${API_BASE}/admin/instance`,
    users: () => `${API_BASE}/admin/users`,
    user: (id: UserId) => `${API_BASE}/admin/users/${id}`,
  },
  account: {
    get: () => `${API_BASE}/account`,
    password: () => `${API_BASE}/account/password`,
    feverPassword: () => `${API_BASE}/account/fever/password`,
    delete: () => `${API_BASE}/account`,
  },
  settings: {
    get: () => `${API_BASE}/settings`,
    update: () => `${API_BASE}/settings`,
    import: () => `${API_BASE}/settings/opml/import`,
    export: () => `${API_BASE}/settings/opml/export`,
  },
  shortcuts: {
    list: () => `${API_BASE}/settings/shortcuts`,
    update: (action: ShortcutAction) => `${API_BASE}/settings/shortcuts/${action}`,
    reset: (action: ShortcutAction) => `${API_BASE}/settings/shortcuts/${action}`,
  },
  hostCredentials: {
    list: () => `${API_BASE}/host-credentials`,
    create: () => `${API_BASE}/host-credentials`,
    update: (id: HostCredentialId) => `${API_BASE}/host-credentials/${id}`,
    delete: (id: HostCredentialId) => `${API_BASE}/host-credentials/${id}`,
  },
  webhooks: {
    list: () => `${API_BASE}/webhooks`,
    create: () => `${API_BASE}/webhooks`,
    update: (id: WebhookId) => `${API_BASE}/webhooks/${id}`,
    delete: (id: WebhookId) => `${API_BASE}/webhooks/${id}`,
    listForFeed: (id: FeedId) => `${API_BASE}/feeds/${id}/webhooks`,
    attach: (feedId: FeedId, webhookId: WebhookId) =>
      `${API_BASE}/feeds/${feedId}/webhooks/${webhookId}`,
    detach: (feedId: FeedId, webhookId: WebhookId) =>
      `${API_BASE}/feeds/${feedId}/webhooks/${webhookId}`,
  },
  // Desktop only, unauthenticated, and deliberately not under /api/v1 -- see
  // the matching route in desktop/src-tauri/src/backend.rs.
  desktop: {
    youtubeEmbed: (videoId: string) => `/youtube-embed?v=${encodeURIComponent(videoId)}`,
  },
} as const;

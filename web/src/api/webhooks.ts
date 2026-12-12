import type { Webhook } from "../types/Webhook";
import type { FeedWebhookView } from "../types/FeedWebhookView";
import type { FeedId } from "../types/FeedId";
import type { WebhookId } from "../types/WebhookId";
import type { CreateWebhook } from "../types/CreateWebhook";
import type { UpdateWebhook } from "../types/UpdateWebhook";
import { apiFetch, ENDPOINTS } from "../utils/api";
import { json, noContent } from "../utils/response";

export const getWebhooks = (): Promise<Webhook[]> =>
  apiFetch(ENDPOINTS.webhooks.list()).then<Webhook[]>(json);

export const getFeedWebhooks = (id: FeedId): Promise<FeedWebhookView[]> =>
  apiFetch(ENDPOINTS.webhooks.listForFeed(id)).then<FeedWebhookView[]>(json);

export const createWebhook = (body: CreateWebhook): Promise<Webhook> =>
  apiFetch(ENDPOINTS.webhooks.create(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then<Webhook>(json);

export const updateWebhook = (id: WebhookId, body: UpdateWebhook): Promise<Webhook> =>
  apiFetch(ENDPOINTS.webhooks.update(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then<Webhook>(json);

export const deleteWebhook = (id: WebhookId): Promise<Webhook> =>
  apiFetch(ENDPOINTS.webhooks.delete(id), { method: "DELETE" }).then<Webhook>(json);

export const attachWebhook = (feedId: FeedId, webhookId: WebhookId): Promise<void> =>
  apiFetch(ENDPOINTS.webhooks.attach(feedId, webhookId), { method: "PUT" }).then(noContent);

export const detachWebhook = (feedId: FeedId, webhookId: WebhookId): Promise<void> =>
  apiFetch(ENDPOINTS.webhooks.detach(feedId, webhookId), { method: "DELETE" }).then(
    noContent,
  );

import type { Feed } from "../types/Feed";
import type { FeedView } from "../types/FeedView";
import type { FeedId } from "../types/FeedId";
import type { CreateFeed } from "../types/CreateFeed";
import type { UpdateFeed } from "../types/UpdateFeed";
import { apiFetch, ENDPOINTS } from "../utils/api";
import { json, noContent } from "../utils/response";

export const getFeeds = (): Promise<FeedView[]> =>
  apiFetch(ENDPOINTS.feeds.list()).then<FeedView[]>(json);

export const getFeed = (id: FeedId): Promise<Feed> =>
  apiFetch(ENDPOINTS.feeds.get(id)).then<Feed>(json);

/** URL of a feed's icon, or `undefined` when it has none (render the initials then). */
export const feedIconUrl = (feed?: { id: FeedId; hasIcon: boolean }): string | undefined =>
  feed?.hasIcon ? ENDPOINTS.feeds.icon(feed.id) : undefined;


export const createFeed = (body: CreateFeed): Promise<Feed> =>
  apiFetch(ENDPOINTS.feeds.create(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then<Feed>(json);

export const updateFeed = (id: FeedId, body: UpdateFeed): Promise<Feed> =>
  apiFetch(ENDPOINTS.feeds.update(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then<Feed>(json);

export const deleteFeed = (id: FeedId): Promise<Feed> =>
  apiFetch(ENDPOINTS.feeds.delete(id), { method: "DELETE" }).then<Feed>(json);

export const pollFeeds = (): Promise<void> =>
  apiFetch(ENDPOINTS.feeds.poll(), { method: "POST" }).then(noContent);

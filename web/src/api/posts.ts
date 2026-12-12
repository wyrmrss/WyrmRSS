import type { Post } from "../types/Post";
import type { PostId } from "../types/PostId";
import type { PagedResponse } from "../types/PagedResponse";
import type { UpdatePost } from "../types/UpdatePost";
import type { UpdatePostResponse } from "../types/UpdatePostResponse";
import type { ListPosts } from "../types/ListPosts";
import type { MarkReadTarget } from "../types/MarkReadTarget";
import { apiFetch, ENDPOINTS } from "../utils/api";
import type { ListPostArchive } from "../types/ListPostArchive";
import type { PostArchive } from "../types/PostArchive";
import { json, noContent } from "../utils/response";

export const listPosts = (params: ListPosts): Promise<PagedResponse<Array<Post>>> =>
  apiFetch(ENDPOINTS.posts.list(params)).then<PagedResponse<Array<Post>>>(json);

export const getPost = (id: PostId): Promise<Post> =>
  apiFetch(ENDPOINTS.posts.get(id)).then<Post>(json);

export const listArchivedPosts = (params: ListPostArchive): Promise<PagedResponse<Array<PostArchive>>> =>
  apiFetch(ENDPOINTS.posts.listArchived(params)).then<PagedResponse<Array<PostArchive>>>(json);

export const getArchivedPost = (id: PostId): Promise<PostArchive> =>
  apiFetch(ENDPOINTS.posts.getArchivedPost(id)).then<PostArchive>(json);

export const archivePost = (id: PostId): Promise<PostArchive> =>
  apiFetch(ENDPOINTS.posts.archive(id), { method: "POST" }).then<PostArchive>(json);

export const unarchivePost = (id: PostId): Promise<void> =>
  apiFetch(ENDPOINTS.posts.unarchive(id), { method: "DELETE" }).then(noContent);

export const markPostsRead = (body: MarkReadTarget): Promise<void> =>
  apiFetch(ENDPOINTS.posts.markRead(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(noContent);

export const updatePost = (id: PostId, data: UpdatePost): Promise<UpdatePostResponse> =>
  apiFetch(ENDPOINTS.posts.update(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then<UpdatePostResponse>(json);

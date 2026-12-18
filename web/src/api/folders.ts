import { apiFetch, ENDPOINTS } from "../utils/api";
import type { Folder } from "../types/Folder";
import type { FolderId } from "../types/FolderId";
import type { CreateFolder } from "../types/CreateFolder";
import type { UpdateFolder } from "../types/UpdateFolder";
import { json } from "../utils/response";

export const getFolders = (): Promise<Folder[]> =>
  apiFetch(ENDPOINTS.folders.list()).then<Folder[]>(json);

export const createFolder = (body: CreateFolder): Promise<Folder> =>
  apiFetch(ENDPOINTS.folders.create(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then<Folder>(json);

export const updateFolder = (id: FolderId, body: UpdateFolder): Promise<Folder> =>
  apiFetch(ENDPOINTS.folders.update(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then<Folder>(json);

export const deleteFolder = (id: FolderId): Promise<Folder> =>
  apiFetch(ENDPOINTS.folders.delete(id), { method: "DELETE" }).then<Folder>(json);


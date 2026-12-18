import type { HostCredential } from "../types/HostCredential";
import type { HostCredentialId } from "../types/HostCredentialId";
import type { CreateHostCredential } from "../types/CreateHostCredential";
import type { UpdateHostCredential } from "../types/UpdateHostCredential";
import { apiFetch, ENDPOINTS } from "../utils/api";
import { json } from "../utils/response";

export const getHostCredentials = (): Promise<HostCredential[]> =>
  apiFetch(ENDPOINTS.hostCredentials.list()).then<HostCredential[]>(json);

export const createHostCredential = (body: CreateHostCredential): Promise<HostCredential> =>
  apiFetch(ENDPOINTS.hostCredentials.create(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then<HostCredential>(json);

export const updateHostCredential = (
  id: HostCredentialId,
  body: UpdateHostCredential,
): Promise<HostCredential> =>
  apiFetch(ENDPOINTS.hostCredentials.update(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then<HostCredential>(json);

export const deleteHostCredential = (id: HostCredentialId): Promise<HostCredential> =>
  apiFetch(ENDPOINTS.hostCredentials.delete(id), { method: "DELETE" }).then<HostCredential>(
    json,
  );

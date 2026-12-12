import type { InstanceSetup } from "../types/InstanceSetup";
import type { LocalInstanceResponse } from "../types/LocalInstanceResponse";
import type { UpdateLocalInstance } from "../types/UpdateLocalInstance";
import { apiFetch, ENDPOINTS } from "../utils/api";
import { json, noContent } from "../utils/response";

/** Public, readable before sign-in. Some fields are hidden until signed in. */
export const getLocalInstance = (): Promise<LocalInstanceResponse> =>
  apiFetch(ENDPOINTS.instance.get()).then(json<LocalInstanceResponse>);

/** Creates the owner account; the response sets the session cookie. */
export const setupInstance = (body: InstanceSetup): Promise<void> =>
  apiFetch(ENDPOINTS.instance.setup(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(noContent);

/** Admins only. */
export const updateLocalInstance = (body: UpdateLocalInstance): Promise<LocalInstanceResponse> =>
  apiFetch(ENDPOINTS.admin.instance(), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(json<LocalInstanceResponse>);

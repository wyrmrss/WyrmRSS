import type { Settings } from "../types/Settings";
import type { UpdateSettings } from "../types/UpdateSettings";
import { apiFetch, ENDPOINTS } from "../utils/api";
import { json, noContent } from "../utils/response";

export const getSettings = (): Promise<Settings> =>
  apiFetch(ENDPOINTS.settings.get()).then(json<Settings>);

export const updateSettings = (body: Partial<UpdateSettings>): Promise<Settings> =>
  apiFetch(ENDPOINTS.settings.update(), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(json<Settings>);

export const importOpml = (file: File): Promise<void> =>
  apiFetch(ENDPOINTS.settings.import(), {
    method: "POST",
    headers: { "Content-Type": "application/xml" },
    body: file,
  }).then(noContent);

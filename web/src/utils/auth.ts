import { apiFetch, ENDPOINTS } from "./api";
import type { AuthStatusResponse } from "../types/AuthStatusResponse";

export async function fetchAuthStatus(): Promise<AuthStatusResponse | null> {
  try {
    const response = await apiFetch(ENDPOINTS.auth.status());
    return response.ok ? await response.json() as AuthStatusResponse : null;
  } catch {
    return null;
  }
}

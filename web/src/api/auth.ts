import type { LoginRequest } from "../types/LoginRequest";
import type { OidcSignup } from "../types/OidcSignup";
import type { RegisterAccount } from "../types/RegisterAccount";
import { apiFetch, ENDPOINTS } from "../utils/api";

/** Signs in with a password. Returns the raw response for the sign-in form to check. */
export const login = (body: LoginRequest): Promise<Response> =>
  apiFetch(ENDPOINTS.auth.login(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

/** Sends the browser to the identity provider to link it to the signed-in account. */
export function startOidcLink(returnTo?: string) {
  const params = new URLSearchParams({ link: "true" });
  if (returnTo) params.set("return_to", returnTo);
  window.location.assign(`${ENDPOINTS.auth.oidcLogin()}?${params}`);
}

/** Starts an OpenID Connect sign-up. Returns the raw response for the sign-up form to check. */
export const oidcSignup = (body: OidcSignup, returnTo: string): Promise<Response> =>
  apiFetch(`${ENDPOINTS.auth.oidcRegister()}?${new URLSearchParams({ return_to: returnTo })}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

/** Creates an account and signs in. Returns the raw response for the sign-up form to check. */
export const register = (body: RegisterAccount): Promise<Response> =>
  apiFetch(ENDPOINTS.auth.register(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

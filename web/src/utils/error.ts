import i18n from "../i18n";
import type { WyrmErrorCode } from "../types/WyrmErrorCode";
import { AUTH } from "./constants";

/** Values for the placeholders in a code's translation, e.g. `{ min: 8 }`. */
export type ErrorParams = Record<string, string | number>;

/** API failure carrying the status, plus the error `code` and its `params` when the server sent one. */
export class ApiError extends Error {
  status: number;
  code?: WyrmErrorCode;
  params?: ErrorParams;

  constructor(status: number, code?: WyrmErrorCode, params?: ErrorParams) {
    // The message is only for logs, errorMessage builds what the user sees.
    super(code ?? `HTTP ${status}`);
    this.status = status;
    this.code = code;
    this.params = params;
  }
}

/**
 * The text to show for a failed request: the translated code with its params filled in,
 * the generic error when there's no code, or "server unreachable" for a network error.
 */
export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return i18n.t("error.server_unreachable");
  if (!error.code) return i18n.t("error.generic");
  return i18n.t(`error.${error.code}`, { ...error.params, defaultValue: error.code });
}

export async function throwApiError(res: Response): Promise<never> {
  const body = (await res.json().catch(() => undefined)) as
    | { code?: WyrmErrorCode; params?: ErrorParams }
    | undefined;
  // A write blocked in demo mode (see DemoBanner).
  if (body?.code === "request.demo_restricted") window.dispatchEvent(new Event("wyrm:demo-restricted"));
  // A 401 without a code comes from a proxy in front of Wyrm.
  if (body?.code === "auth.sign_in_required" || (res.status === 401 && !body?.code)) {
    window.dispatchEvent(new Event(AUTH.unauthorizedEvent));
  }
  throw new ApiError(res.status, body?.code, body?.params);
}

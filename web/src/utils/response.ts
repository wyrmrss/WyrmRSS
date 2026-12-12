import { AUTH } from "./constants";
import { throwApiError } from "./error";

export async function json<T>(res: Response): Promise<T> {
  isUnauthorized(res);
  if (!res.ok) await throwApiError(res);
  return res.json();
}

export async function noContent(res: Response): Promise<void> {
  isUnauthorized(res);
  if (!res.ok) await throwApiError(res);
}

function isUnauthorized(res: Response) {
  if (res.status === 401) {
    window.dispatchEvent(new Event(AUTH.unauthorizedEvent));
    throw new Error("Unauthorized");
  }
}

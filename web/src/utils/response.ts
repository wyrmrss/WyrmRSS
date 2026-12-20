import { throwApiError } from "./error";

export async function json<T>(res: Response): Promise<T> {
  if (!res.ok) await throwApiError(res);
  return res.json();
}

export async function noContent(res: Response): Promise<void> {
  if (!res.ok) await throwApiError(res);
}

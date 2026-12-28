import { API_URL } from "../config";

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Calls the same Express backend as the website. The player session is the backend's httpOnly cookie
 * (`gx_player`); the phone's native networking stores it and sends it back like a browser does.
 */
export async function api<T>(path: string, init: { method?: string; json?: unknown; headers?: Record<string, string> } = {}): Promise<T> {
  // Identical GETs running at the same time (e.g. two sections asking for the same list) share one request.
  const shareable = init.json === undefined && (!init.method || init.method.toUpperCase() === "GET") && !init.headers;
  if (!shareable) return send<T>(path, init);
  const running = inflightGets.get(path);
  if (running) return running as Promise<T>;
  const request = send<T>(path, init);
  inflightGets.set(path, request);
  const clear = () => {
    if (inflightGets.get(path) === request) inflightGets.delete(path);
  };
  request.then(clear, clear);
  return request;
}

const inflightGets = new Map<string, Promise<unknown>>();

async function send<T>(path: string, init: { method?: string; json?: unknown; headers?: Record<string, string> }): Promise<T> {
  const { json, headers, method } = init;
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      credentials: "include",
      headers: { Accept: "application/json", ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      body: json !== undefined ? JSON.stringify(json) : undefined,
    });
  } catch {
    throw new ApiError("Can't reach the server. Please check your internet and try again.", 0);
  }
  const body = (await res.json().catch(() => null)) as ({ error?: string } & T) | null;
  if (!res.ok) {
    const fallback = res.status >= 500 ? "Server error. Please try again in a moment." : res.status === 413 ? "That's too much data." : "Request failed.";
    throw new ApiError(body?.error ?? fallback, res.status);
  }
  return body as T;
}

/** Turns a 404 into `null` (for "get by id" calls). */
export async function orNull<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** Builds "?a=1&b=2" from defined values. */
export function query(params: Record<string, string | number | boolean | undefined>): string {
  const parts: string[] = [];
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

export const seg = (id: string) => encodeURIComponent(id);

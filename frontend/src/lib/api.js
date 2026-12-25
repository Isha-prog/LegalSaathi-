// Talks to the Vercel API. When the API or database isn't available
// (local `vite dev`, the preview build, or no MONGODB_URI yet) callers get
// an `offline` result and the app falls back to demo mode.

const PREVIEW = import.meta.env?.VITE_PREVIEW === "1";
const TOKEN_KEY = "ls_token";
const USER_KEY = "ls_user";

export class ApiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

function store() {
  try { return window.localStorage; } catch { return null; }
}

export function getSession() {
  try {
    const token = store()?.getItem(TOKEN_KEY);
    const user = JSON.parse(store()?.getItem(USER_KEY) || "null");
    return token && user ? { token, user } : null;
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  try {
    store()?.setItem(TOKEN_KEY, token);
    store()?.setItem(USER_KEY, JSON.stringify(user));
  } catch { /* storage blocked: session lasts for this tab only */ }
}

export function clearSession() {
  try {
    store()?.removeItem(TOKEN_KEY);
    store()?.removeItem(USER_KEY);
  } catch { /* ignore */ }
}

// Returns parsed JSON. Throws ApiError("OFFLINE") when the backend can't be reached
// or isn't configured, and ApiError(<code>, status) for real API errors.
export async function api(path, { method = "GET", body, token, timeout = 25000 } = {}) {
  if (PREVIEW) throw new ApiError("OFFLINE", 0);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  let res;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      signal: controller.signal,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("OFFLINE", 0);
  } finally {
    clearTimeout(timer);
  }
  const type = res.headers.get("content-type") || "";
  // `vite dev` without `vercel dev` answers /api/* with index.html or 404.
  if (!type.includes("application/json")) throw new ApiError("OFFLINE", res.status);
  const data = await res.json().catch(() => ({}));
  if (res.status === 503) throw new ApiError("OFFLINE", 503);
  if (!res.ok) throw new ApiError(data.error || "SERVER_ERROR", res.status);
  return data;
}

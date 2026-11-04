const BASE_URL = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/v1`;
const TIMEOUT_MS = 15000;

let _accessToken = null;
let _refreshPromise = null;
let _onSessionExpired = null;
let _onSessionRefreshed = null;

export function setAccessToken(token) {
  _accessToken = token;
}
export function getAccessToken() {
  return _accessToken;
}
export function clearAccessToken() {
  _accessToken = null;
}
export function setSessionExpiredHandler(fn) {
  _onSessionExpired = fn;
}

export function setSessionRefreshedHandler(fn) {
  _onSessionRefreshed = fn;
}
export async function refreshSession() {
  if (_refreshPromise) return _refreshPromise;
  _refreshPromise = _lockedRefresh().finally(() => {
    _refreshPromise = null;
  });
  return _refreshPromise;
}

function _lockedRefresh() {
  if (typeof navigator !== "undefined" && navigator.locks?.request) {
    return navigator.locks.request("edunexus-refresh", () => _doRefresh());
  }
  return _doRefresh();
}

async function _doRefresh() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      signal: controller.signal,
    });
  } catch {
    clearTimeout(timer);
    throw new Error("refresh_failed");
  }
  clearTimeout(timer);
  if (!res.ok) {
    clearAccessToken();
    throw new Error("refresh_failed");
  }
  const data = await res.json();
  setAccessToken(data.accessToken);
  if (_onSessionRefreshed) _onSessionRefreshed(data.user);
  return data;
}

async function doFetch(url, method, headers, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      method,
      headers,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === "AbortError")
      throw { status: 0, errorType: "timeout", message: "Request timed out" };
    throw {
      status: 0,
      errorType: "ServiceUnavailable",
      message: "Network error",
    };
  } finally {
    clearTimeout(timer);
  }
}

function sessionExpired() {
  clearAccessToken();
  if (_onSessionExpired) _onSessionExpired();
  return { status: 401, errorType: "Unauthorized", message: "Session expired" };
}

async function request(
  method,
  path,
  { body, query, isText = false, isAuth = false } = {},
) {
  const url = new URL(`${BASE_URL}${path}`);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
  }

  const headers = { "Content-Type": "application/json" };
  if (!isAuth && _accessToken)
    headers["Authorization"] = `Bearer ${_accessToken}`;

  let res = await doFetch(url.toString(), method, headers, body);

  if (res.status === 401 && !isAuth) {
    try {
      await refreshSession();
    } catch {
      throw sessionExpired();
    }
    headers["Authorization"] = `Bearer ${_accessToken}`;
    res = await doFetch(url.toString(), method, headers, body);
    if (res.status === 401) throw sessionExpired();
  }

  if (res.status === 204) return null;

  if (!res.ok) {
    let message = "An error occurred";
    let details;
    try {
      const err = await res.json();
      message = err?.message || message;
      details = err?.details;
    } catch {}
    if (res.status >= 500) message = "Internal server error";
    throw {
      status: res.status,
      errorType: statusToType(res.status),
      message,
      details,
    };
  }
  if (isText) return await res.text();
  try {
    return await res.json();
  } catch {
    throw {
      status: res.status,
      errorType: statusToType(res.status),
      message: "Unexpected response",
    };
  }
}

function statusToType(status) {
  if (status >= 500) return "ServiceUnavailable";
  const map = {
    400: "BadRequest",
    401: "Unauthorized",
    403: "Forbidden",
    404: "ResourceUnavailable",
    409: "Conflict",
    422: "BadRequest",
    429: "RateLimited",
  };
  return map[status] || "default";
}

export const api = {
  get: (path, query) => request("GET", path, { query }),
  post: (path, body, query) => request("POST", path, { body, query }),
  patch: (path, body, query) => request("PATCH", path, { body, query }),

  postText: (path, body, query) =>
    request("POST", path, { body, query, isText: true }),
  patchText: (path, body, query) =>
    request("PATCH", path, { body, query, isText: true }),

  authPost: (path, body) => request("POST", path, { body, isAuth: true }),
};

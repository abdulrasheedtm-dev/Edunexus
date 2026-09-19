const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
async function request(method, path, body = null) {
  const token = localStorage.getItem("edunexus_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  const config = {
    method,
    headers,
    ...(body && { body: JSON.stringify(body) }),
  };
  const res = await fetch(`${BASE_URL}${path}`, config);
  let data;
  try {
    data = await res.json();
  } catch {
    throw {
      errorType: "ServiceUnavailable",
      message: "Server returned an unexpected response",
    };
  }
  if (!res.ok) {
    throw {
      status: res.status,
      errorType: data?.errorType || "default",
      message: data?.message || "An unexpected error occurred",
    };
  }

  return data;
}
export const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body),
  patch: (path, body) => request("PATCH", path, body),
  delete: (path) => request("DELETE", path),
};

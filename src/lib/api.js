const API_BASE = "https://api.salonstudio.space/api/v1";

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("sd_token");
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // 401 means token invalid/expired — clear it
  if (res.status === 401) {
    localStorage.removeItem("sd_token");
    localStorage.removeItem("sd_user");
    if (window.location.pathname !== "/login" && window.location.hash !== "#login") {
      window.location.hash = "#login";
    }
    throw new Error("Session expired. Please log in again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data.message ||
      data.error?.message ||
      (res.status === 502
        ? "The server is temporarily unable to process this request. Please try again shortly."
        : `Request failed: ${res.status}`);
    throw new Error(message);
  }
  return data;
}

export const api = {
  get: (path) => apiRequest(path, { method: "GET" }),
  post: (path, body) =>
    apiRequest(path, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  patch: (path, body) =>
    apiRequest(path, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  del: (path) => apiRequest(path, { method: "DELETE" }),
};

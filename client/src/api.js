const API_BASE = import.meta.env.VITE_API_BASE || "/api";

function tokenHeader() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function buildApiUrl(path) {
  const normalizedBase = API_BASE.replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(buildApiUrl(path), {
      headers: {
        "Content-Type": "application/json",
        ...tokenHeader(),
        ...(options.headers || {})
      },
      ...options
    });
  } catch {
    throw new Error("API server unreachable. Start the backend on port 5000.");
  }

  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
  }

  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}

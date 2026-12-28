import { PREVIEW_MODE, previewResponse } from "./frontendPreview";

// Small wrapper around the backend API. One login token per portal role.
const key = (role) => `svcn_${PREVIEW_MODE ? "preview" : "connected"}_token_${role}`;

export const hasToken = (role) => Boolean(sessionStorage.getItem(key(role)));
export const setToken = (role, token) => sessionStorage.setItem(key(role), token);
export const clearToken = (role) => sessionStorage.removeItem(key(role));

export async function api(path, { role, method = "GET", body } = {}) {
  const token = role && sessionStorage.getItem(key(role));
  if (PREVIEW_MODE) return previewResponse(path, { role, method, body, token });
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("Request timed out. Please check if the backend server is running.");
    }
    throw new Error("Cannot reach the server. Is the backend running?");
  } finally {
    window.clearTimeout(timeoutId);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) {
      clearToken(role);
      window.dispatchEvent(new CustomEvent("svcn-signed-out", { detail: role }));
    }
    throw new Error(data?.error || `Request failed (HTTP ${response.status}).`);
  }
  return data;
}

export async function uploadFile(role, file, meta = {}) {
  if (PREVIEW_MODE) throw new Error("File uploads require the SVCN backend.");
  if (!file) throw new Error("Please select a file.");
  if (file.size > 5 * 1024 * 1024) throw new Error("File size must be 5 MB or less.");
  const base64Data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
  return api("/files/upload", {
    role,
    method: "POST",
    body: {
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      category: meta.category || "general",
      department: meta.department || "",
      semester: meta.semester || "",
      section: meta.section || "",
      base64Data,
    },
  });
}

export async function downloadFile(role, fileId, fallbackName = "download") {
  const token = role && sessionStorage.getItem(key(role));
  if (PREVIEW_MODE) throw new Error("File downloads require the SVCN backend.");
  const response = await fetch(`/api/files/${encodeURIComponent(fileId)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.error || `Download failed (HTTP ${response.status}).`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fallbackName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function signIn(role, email, password) {
  const { token } = await api("/auth/login", { method: "POST", body: { role, email, password } });
  setToken(role, token);
}

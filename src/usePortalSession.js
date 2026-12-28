import { useCallback, useEffect, useState } from "react";
import { api, clearToken, hasToken } from "./api";
import { useLive } from "./useLive";

// Keeps one portal's sign-in state and its data loaded from the backend.
export function usePortalSession(role, emptyState) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => hasToken(role));
  const [data, setData] = useState(emptyState);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setLoadError("");
      const state = await api(`/${role}/state`, { role });
      if (!state || typeof state !== "object" || Array.isArray(state)) {
        throw new Error("Received an invalid response from the backend server.");
      }
      setData({ ...emptyState, ...state });
      setReady(true);
    } catch (error) {
      setLoadError(error.message);
    }
  }, [role, emptyState]);

  useEffect(() => {
    if (isAuthenticated) refresh();
    else {
      setData(emptyState);
      setReady(false);
    }
  }, [isAuthenticated, refresh]);

  useEffect(() => {
    const onSignedOut = (event) => event.detail === role && setIsAuthenticated(false);
    window.addEventListener("svcn-signed-out", onSignedOut);
    return () => window.removeEventListener("svcn-signed-out", onSignedOut);
  }, [role]);

  useLive(refresh, isAuthenticated);

  const login = () => setIsAuthenticated(true);
  const logout = () => {
    clearToken(role);
    setIsAuthenticated(false);
  };

  // Runs a change on the server; tells the user if it fails.
  const send = async (path, method, body) => {
    try {
      return await api(`/${role}${path}`, { role, method, body });
    } catch (error) {
      window.alert(error.message);
      return null;
    }
  };

  return { isAuthenticated, data, setData, ready, loadError, refresh, login, logout, send };
}

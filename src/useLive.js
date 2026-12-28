import { PREVIEW_MODE } from "./frontendPreview";
import { useEffect, useRef } from "react";

const listeners = new Set();
let source = null;
let timer = 0;

// One shared connection; calls back shortly after anything changes on the server.
export function useLive(callback, enabled = true) {
  const latest = useRef(callback);
  latest.current = callback;

  useEffect(() => {
    if (PREVIEW_MODE || !enabled || typeof EventSource === "undefined") return undefined;
    const listener = () => latest.current();
    listeners.add(listener);
    if (!source) {
      source = new EventSource("/api/public/stream");
      source.addEventListener("change", () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => listeners.forEach((run) => run()), 500);
      });
    }
    return () => {
      listeners.delete(listener);
      if (!listeners.size) {
        source.close();
        source = null;
      }
    };
  }, [enabled]);
}

import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxy = env.VITE_SVCN_API_MODE === "connected"
    ? { "/api": env.SVCN_API_TARGET || "http://127.0.0.1:5000" }
    : undefined;
  return { plugins: [react()], server: { proxy }, preview: { proxy } };
});

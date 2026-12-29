import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // The BFF compares the host with the origin, so the proxy must keep the original one
  server: { proxy: { "/api": { target: "http://127.0.0.1:3000", changeOrigin: false } } },
  test: { environment: "jsdom", restoreMocks: true, unstubGlobals: true },
});

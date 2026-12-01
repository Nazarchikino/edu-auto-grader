import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function resolveManualChunk(id: string): string | undefined {
  const normalizedId = id.replace(/\\/g, "/");

  // Keep Vite preload and CJS interop helpers in the always-loaded core vendor chunk
  // so Rollup never places them inside the lazy `vendor-monaco` chunk.
  if (
    normalizedId.includes("vite/preload-helper") ||
    normalizedId.includes("commonjsHelpers")
  ) {
    return "vendor-react";
  }

  if (!normalizedId.includes("/node_modules/")) {
    return undefined;
  }

  if (
    normalizedId.includes("/node_modules/monaco-editor/") ||
    normalizedId.includes("/node_modules/@monaco-editor/")
  ) {
    return "vendor-monaco";
  }

  if (normalizedId.includes("/node_modules/lucide-react/")) {
    return "vendor-icons";
  }

  if (
    normalizedId.includes("/node_modules/react/") ||
    normalizedId.includes("/node_modules/react-dom/") ||
    normalizedId.includes("/node_modules/scheduler/") ||
    normalizedId.includes("/node_modules/react-router/") ||
    normalizedId.includes("/node_modules/react-router-dom/") ||
    normalizedId.includes("/node_modules/@remix-run/router/") ||
    normalizedId.includes("/node_modules/@tanstack/react-query/") ||
    normalizedId.includes("/node_modules/@tanstack/query-core/")
  ) {
    return "vendor-react";
  }

  return undefined;
}

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: resolveManualChunk,
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
      "/media": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});

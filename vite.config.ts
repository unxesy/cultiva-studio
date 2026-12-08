import { defineConfig } from "vite";
import { realpathSync } from "node:fs";
import { localPorts } from "./local-ports";

export default defineConfig(({ mode }) => ({
  // As worktrees também são acessadas por junções de diretório no Windows.
  root: realpathSync(process.cwd()),
  base: "./",
  server: { host: "127.0.0.1", port: localPorts(mode).app, strictPort: true },
  preview: { host: "127.0.0.1", port: localPorts(mode).app, strictPort: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.endsWith("/export/fonts.ts") ||
            (id.includes("@fontsource-variable") && /\?(inline|raw)$/.test(id))
          )
            return "fontes-html";
        },
      },
    },
  },
}));

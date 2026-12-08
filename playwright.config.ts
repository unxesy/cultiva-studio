import { defineConfig } from "@playwright/test";
import { localPorts } from "./local-ports";

const { e2e } = localPorts("test");
const baseURL = `http://127.0.0.1:${e2e}`;
export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  workers: 2,
  timeout: 45000,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    ...["chrome", "msedge"].map((channel) => ({
      name: channel,
      testIgnore: "*firefox.spec.ts",
      use: { channel, viewport: { width: 1440, height: 900 } },
    })),
    { name: "firefox-pdf", testMatch: "*firefox.spec.ts" },
  ],
  webServer: {
    command: `node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${e2e} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
});

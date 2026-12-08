import { test, expect } from "@playwright/test";
import { createServer, preview } from "vite";
import { once } from "node:events";
import type { AddressInfo } from "node:net";

test("Entrada de desenvolvimento e build em subdiretório", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "chrome");
  test.setTimeout(60000);
  const dev = await createServer({
    server: { host: "127.0.0.1", port: 0, strictPort: true },
    logLevel: "error",
  });
  try {
    const http = dev.httpServer!;
    // Vite trata a porta 0 em dev.listen() como a porta padrão.
    const listening = once(http, "listening");
    http.listen(0, "127.0.0.1");
    await listening;
    const { port } = http.address() as AddressInfo;
    await page.goto(`http://127.0.0.1:${port}/?demo=programacao`);
    await expect(page.locator(".g-demo-flag")).toBeVisible({ timeout: 20000 });
  } finally {
    await dev.close();
  }
  await page.goto("about:blank");
  await page.route(/^https?:\/\//, (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1"
      ? route.continue()
      : route.abort(),
  );
  const server = await preview({
    base: "/cultiva/",
    preview: { host: "127.0.0.1", port: 0, strictPort: true },
    logLevel: "error",
  });
  try {
    const { port } = server.httpServer.address() as AddressInfo;
    const origin = `http://127.0.0.1:${port}`;
    const resources: string[] = [];
    page.on("request", (req) => resources.push(req.url()));
    await page.goto(`${origin}/cultiva/?demo=catalogo`);
    await expect(
      page.getByText("Salvo neste navegador", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(page.locator(".g-cover__title")).toContainText("Entre Fios");
    expect(
      resources
        .filter((u) => u.startsWith("http:") && new URL(u).origin === origin)
        .every((u) => u.startsWith(`${origin}/cultiva/`)),
    ).toBe(true);
  } finally {
    const closed = once(server.httpServer, "close");
    server.httpServer.close();
    if ("closeAllConnections" in server.httpServer)
      server.httpServer.closeAllConnections();
    await closed;
  }
});

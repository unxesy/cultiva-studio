import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseProject } from "../src/domain/project";

const waitSaved = (page: Page) =>
  expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
async function openDemo(page: Page, kind: string) {
  await page.goto("/?demo=" + kind);
  await waitSaved(page);
}
async function selectFirst(page: Page) {
  await page
    .getByRole("button", { name: /^Editar Nº 01/ })
    .first()
    .press("Enter");
}
test("data inválida continua pendente e o backup válido reabre", async ({
  page,
}) => {
  await openDemo(page, "programacao");
  await selectFirst(page);
  const date = page.getByLabel(/^Data/);
  await date.fill("20260-12-12");
  await expect(date).toHaveAttribute("aria-invalid", "true");
  await expect(
    page.getByText("Campos pendentes", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Exportar", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Baixar página" }),
  ).toBeDisabled();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar projeto" }).click();
  const file = (await (await downloading).path())!;
  const p = parseProject(JSON.parse(readFileSync(file, "utf8")));
  expect(p.items[0].date).toBe("2026-12-12");
  await date.fill("2028-02-29");
  await waitSaved(page);
  await page
    .locator('input[aria-label="Arquivo de projeto"]')
    .setInputFiles(file);
  await waitSaved(page);
});

test("URL válida salva sem blur e rascunho inválido resiste à troca de item", async ({
  page,
}) => {
  await openDemo(page, "portfolio");
  await selectFirst(page);
  const link = page.getByLabel(/^Link/);
  await link.fill("https://example.org/novo");
  await waitSaved(page);
  await page.reload();
  await selectFirst(page);
  await expect(link).toHaveValue("https://example.org/novo");
  await link.fill("example.org/sem-protocolo");
  await page
    .getByRole("button", { name: /^Editar Nº 02/ })
    .first()
    .press("Enter");
  await expect(
    page.getByText("Campos pendentes", { exact: true }),
  ).toBeVisible();
  await selectFirst(page);
  await expect(link).toHaveValue("example.org/sem-protocolo");
  await expect(link).toHaveAttribute("aria-invalid", "true");
  await page
    .getByRole("button", { name: "Descartar valores inválidos" })
    .click();
  await expect(link).toHaveValue("https://example.org/novo");
});

test("lotes globais sobrevivem ao inspetor e sinalizam recusa após a gravação", async ({
  page,
}) => {
  await openDemo(page, "catalogo");
  await page.evaluate(() => {
    const original = window.createImageBitmap.bind(window);
    window.createImageBitmap = new Proxy(original, {
      async apply(fn, target, args) {
        await new Promise((r) => setTimeout(r, 500));
        return Reflect.apply(fn, target, args);
      },
    });
  });
  const p = JSON.parse(
    readFileSync("demos/demo-catalogo.cultiva.json", "utf8"),
  );
  const entry = p.assets[0];
  const photo = {
    name: "válida.webp",
    mimeType: entry.mimeType,
    buffer: Buffer.from(entry.dataUrl.split(",")[1], "base64"),
  };
  await page.locator('input[accept^="image/jpeg"]').setInputFiles([
    photo,
    {
      name: "recusada.heic",
      mimeType: "image/heic",
      buffer: Buffer.alloc(28),
    },
    photo,
  ]);
  await expect(page.getByText(/^Processando fotos/)).toBeVisible();
  await page.getByRole("button", { name: "Acabamento" }).click();
  await page.getByRole("button", { name: "Biblioteca local" }).click();
  await expect(page.getByRole("button", { name: "Acabamento" })).toBeVisible();
  await waitSaved(page);
  await expect(page.getByRole("alert")).toContainText("recusada.heic");
  await expect(page.locator(".g-work__title").last()).toHaveText("válida.webp");
});

test("falha de gravação protege a saída e o retry limpa apenas a falha", async ({
  page,
}) => {
  await openDemo(page, "programacao");
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = original;
      throw new DOMException("Quota", "QuotaExceededError");
    };
  });
  await page.getByLabel("Título", { exact: true }).fill("Mudança recuperada");
  await expect(page.getByRole("alert")).toContainText("A gravação falhou");
  const interrupted = await page.evaluate(() => {
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(interrupted).toBe(true);
  await page.getByRole("button", { name: "Tentar salvar" }).click();
  await waitSaved(page);
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel("Título", { exact: true })).toHaveValue(
    "Mudança recuperada",
  );
});

test("numeração, botões acessíveis e recorte escolhido na impressão", async ({
  page,
}) => {
  await openDemo(page, "catalogo");
  await page.getByLabel(/Recortar para preencher/).check();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".g-cover__media img")).toHaveCSS(
    "object-fit",
    "cover",
  );
  await page.emulateMedia({ media: "screen" });
  await selectFirst(page);
  await page.getByRole("button", { name: "Ocultar", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /^Oculto · Sulco/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Editar Nº 01, Inventário/ }),
  ).toHaveCount(1);
});

test("abertura da demo ignora clique duplicado", async ({ page }) => {
  await page.goto("/");
  await page
    .getByText("Abrir exemplo", { exact: false })
    .first()
    .evaluate((el) => {
      (el as HTMLElement).click();
      (el as HTMLElement).click();
    });
  await waitSaved(page);
  await page.getByRole("button", { name: "Biblioteca local" }).click();
  await expect(
    page.getByRole("button", { name: "Duplicar", exact: true }),
  ).toHaveCount(1);
});

test("agenda portátil em tela estreita e nomes de arquivo sem título", async ({
  page,
  browser,
}, info) => {
  await openDemo(page, "programacao");
  await page.getByRole("button", { name: "Exportar", exact: true }).click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar página" }).click();
  const path = info.outputPath("programacao.html");
  await (await pending).saveAs(path);
  const offline = await browser.newContext({
    offline: true,
    viewport: { width: 360, height: 800 },
  });
  try {
    const sheet = await offline.newPage();
    await sheet.goto(pathToFileURL(path).href);
    await sheet.evaluate(() => document.fonts.ready);
    for (const selector of [".g-day__label", ".g-event__time"]) {
      await expect(sheet.locator(selector).first()).toBeInViewport({
        ratio: 1,
      });
    }
    for (const width of [320, 360, 390]) {
      await sheet.setViewportSize({ width, height: 800 });
      expect(
        await sheet.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      expect(
        await sheet
          .locator(".g-contacts wbr")
          .evaluateAll((points) =>
            points.some((point) =>
              /(?:^|\s)@$/.test(point.previousSibling?.textContent ?? ""),
            ),
          ),
      ).toBe(false);
      await sheet.screenshot({
        path: info.outputPath("programacao-" + width + ".png"),
      });
    }
    await expect(sheet.locator(".g-contacts")).toBeVisible();
  } finally {
    await offline.close();
  }
  await page.getByLabel("Título", { exact: true }).fill("   ");
  await waitSaved(page);
  for (const [button, name] of [
    ["Baixar página", "Material.html"],
    ["Baixar projeto", "Projeto.cultiva.json"],
  ]) {
    await page.getByRole("button", { name: "Exportar", exact: true }).click();
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: button }).click();
    expect((await pending).suggestedFilename()).toBe(name);
  }
});

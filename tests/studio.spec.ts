import { test, expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { kinds } from "../src/domain/project";
const evidence = "test-results/evidencias";
async function saved(page: Page) {
  await expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
}
async function output(page: Page, name: string) {
  await page.getByRole("button", { name: "Exportar", exact: true }).click();
  const wait = page.waitForEvent("download");
  await page.getByRole("button", { name }).click();
  return await wait;
}
for (const kind of kinds)
  test(
    "Edição, PDF e intercâmbio — " + kind,
    async ({ page, browser }, info) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/?demo=" + kind);
      await saved(page);
      const url = page.url();
      const orig = JSON.parse(
        readFileSync("demos/demo-" + kind + ".cultiva.json", "utf8"),
      );
      mkdirSync(evidence, { recursive: true });
      await page.screenshot({
        path: evidence + "/" + kind + "-" + info.project.name + ".png",
      });
      await page.emulateMedia({ media: "print" });
      await expect(
        page.getByRole("button", { name: "Exportar", exact: true }),
      ).toBeHidden();
      await page.pdf({
        path: evidence + "/" + kind + "-" + info.project.name + ".pdf",
        preferCSSPageSize: true,
        printBackground: false,
      });
      await page.emulateMedia({ media: "screen" });
      await page.getByLabel("Título", { exact: true }).fill("Edição local");
      await page
        .getByRole("button", { name: /^Editar Nº/ })
        .first()
        .press("Enter");
      if (kind === "programacao")
        await page.getByLabel(/^Início/).fill("09:15");
      await saved(page);
      await page.reload();
      await saved(page);
      expect(page.url()).toBe(url);
      await expect(page.locator(".g-cover__title")).toHaveText("Edição local");
      if (kind === "programacao")
        await expect(page.locator(".g-event__time").first()).toContainText(
          "09:15",
        );
      const portable = await output(page, "Baixar página");
      const file = info.outputPath("folha.html");
      await portable.saveAs(file);
      const offline = await browser.newContext({ offline: true });
      try {
        const sheet = await offline.newPage();
        const requests: string[] = [];
        sheet.on("request", (r) => {
          if (/^https?:/.test(r.url())) requests.push(r.url());
        });
        await sheet.goto(pathToFileURL(file).href);
        await expect(sheet.locator("h1")).toHaveText("Edição local");
        expect(await sheet.locator("script").count()).toBe(0);
        expect(
          await sheet
            .locator("img")
            .evaluateAll((imgs) =>
              imgs.every((i) => (i as HTMLImageElement).naturalWidth > 0),
            ),
        ).toBe(true);
        expect(requests).toEqual([]);
        await expect(sheet.locator(".g-demo-flag")).toBeVisible();
      } finally {
        await offline.close();
      }
      const downloaded = await output(page, "Baixar projeto");
      const filename = info.outputPath("backup.json");
      await downloaded.saveAs(filename);
      const clean = await browser.newContext();
      try {
        const tab = await clean.newPage();
        await tab.goto(new URL(url).origin);
        await tab
          .locator('input[aria-label="Arquivo de projeto"]')
          .setInputFiles(filename);
        await saved(tab);
        expect(tab.url()).not.toBe(url);
        await expect(tab.locator(".g-cover__title")).toHaveText("Edição local");
        expect(
          JSON.parse(readFileSync(filename, "utf8")).items.filter(
            (i: { hidden: boolean }) => i.hidden,
          ).length,
        ).toBe(orig.items.filter((i: { hidden: boolean }) => i.hidden).length);
      } finally {
        await clean.close();
      }
      await page.evaluate(() =>
        Object.defineProperty(navigator, "clipboard", {
          value: undefined,
          configurable: true,
        }),
      );
      await page.getByRole("button", { name: "Exportar", exact: true }).click();
      await page.getByRole("button", { name: "Copiar texto" }).click();
      const txt = await page.locator("dialog textarea").inputValue();
      expect(txt.startsWith("Exemplo · demonstração")).toBe(true);
      expect(txt).toContain("EDIÇÃO LOCAL");
      for (const i of orig.items.filter((i: { hidden: boolean }) => i.hidden))
        expect(txt).not.toContain(i.title);
      expect(errors).toEqual([]);
    },
  );
for (const kind of kinds)
  test("Edição por toque — " + kind, async ({ page }, info) => {
    mkdirSync(evidence, { recursive: true });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/?demo=" + kind);
    await saved(page);
    await page
      .getByRole("combobox", { name: "Estrutura", exact: true })
      .selectOption({ index: 2 });
    await page.getByLabel("Título", { exact: true }).fill("Em edição");
    await page.getByRole("tab", { name: "Visualizar", exact: true }).click();
    await expect(page.locator(".g-doc")).toContainText("Em edição");
    await page.screenshot({
      path: evidence + "/" + kind + "-mobile-" + info.project.name + ".png",
    });
    await page.getByRole("tab", { name: "Editar", exact: true }).click();
    await expect(page.getByLabel("Título", { exact: true })).toHaveValue(
      "Em edição",
    );
    await page.getByRole("button", { name: "Duplicar", exact: true }).click();
    await page.getByRole("button", { name: "Subir", exact: true }).click();
    await page.getByRole("button", { name: "Ocultar", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Mostrar", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Excluir", exact: true }).click();
    await page.getByRole("button", { name: "Confirmar exclusão" }).click();
    await saved(page);
    for (const w of [320, 390]) {
      await page.setViewportSize({ width: w, height: 800 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  });
test("Importação rejeitada preserva o projeto; links independentes", async ({
  page,
}) => {
  await page.goto("/?demo=inexistente");
  await expect(
    page.getByRole("heading", { name: "O que você quer montar?" }),
  ).toBeVisible();
  await page.goto("/?demo=programacao");
  await saved(page);
  const url = page.url();
  for (const name of [
    "versao-futura",
    "asset-ausente",
    "id-duplicado",
    "url-invalida",
  ]) {
    await page
      .locator('input[aria-label="Arquivo de projeto"]')
      .setInputFiles("testes/fixtures/fixture-" + name + ".invalido.json");
    await expect(page.getByRole("alert")).toBeVisible();
    expect(page.url()).toBe(url);
    await page.getByLabel("Fechar aviso").click();
  }
  await page.goto("/?demo=programacao");
  await saved(page);
  expect(page.url()).not.toBe(url);
  await page.getByRole("button", { name: "Biblioteca local" }).click();
  await expect(
    page.getByRole("button", { name: "Abrir", exact: true }),
  ).toHaveCount(2);
});
test("Quota indisponível permite recuperar o rascunho", async ({ page }) => {
  await page.goto("/?demo=programacao");
  await saved(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException("Quota", "QuotaExceededError");
    };
  });
  await page.getByLabel("Título", { exact: true }).fill("Recuperável");
  await expect(page.getByRole("alert")).toContainText("gravação falhou");
  const dl = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Baixar backup (.cultiva.json)" })
    .click();
  expect((await dl).suggestedFilename()).toContain("Recuperável");
});
test("Estresse tipográfico e PDF", async ({ page }, info) => {
  mkdirSync(evidence, { recursive: true });
  await page.goto("/");
  await page
    .locator("input[type=file]")
    .setInputFiles("testes/fixtures/fixture-estresse-tipografia.cultiva.json");
  await saved(page);
  await expect(page.locator(".g-doc")).toContainText("<script>");
  await page.pdf({
    path: path.join(evidence, "estresse-" + info.project.name + ".pdf"),
    preferCSSPageSize: true,
  });
});

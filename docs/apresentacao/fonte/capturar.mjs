// Capturas reais da aplicação para a apresentação do repositório.
// Uso: com o build servido (npm run build && npm run preview), na raiz do projeto:
//   node docs/apresentacao/fonte/capturar.mjs <pasta-de-saida> [url-base]
// Requer o Google Chrome instalado. Não altera o projeto: grava apenas na pasta indicada.
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const OUT = resolve(process.argv[2] ?? "capturas") + "/";
const BASE = process.argv[3] ?? "http://127.0.0.1:5173/";
const KINDS = ["catalogo", "portfolio", "programacao"];
mkdirSync(OUT, { recursive: true });

const saved = (page) =>
  page.waitForFunction(
    () =>
      [...document.querySelectorAll("[role=status]")].some((e) =>
        e.textContent?.includes("Salvo"),
      ),
    null,
    { timeout: 20000 },
  );
const settle = async (page) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
};

const browser = await chromium.launch({ channel: "chrome" });
const onlyPdf = process.env.SO_PDF === "1";

// Desktop: entrada, editor das três modalidades, diálogo de exportação e saídas.
if (!onlyPdf) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    acceptDownloads: true,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await ctx.newPage();
  await page.goto(BASE);
  await settle(page);
  await page.screenshot({ path: OUT + "desktop-entrada.png" });
  for (const kind of KINDS) {
    await page.goto(BASE + "?demo=" + kind);
    await saved(page);
    await page.getByRole("button", { name: "Dispensar aviso" }).click();
    await page.locator(".g-doc [data-selected]").nth(1).click();
    await settle(page);
    await page.screenshot({ path: OUT + `desktop-${kind}.png` });

    await page.getByRole("button", { name: "Exportar" }).first().click();
    await settle(page);
    if (kind === "programacao")
      await page.screenshot({ path: OUT + "desktop-exportar.png" });
    const [html] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Baixar página/ }).click(),
    ]);
    await html.saveAs(OUT + `${kind}.html`);
    await page.getByRole("button", { name: "Exportar" }).first().click();
    const [json] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /Baixar projeto/ }).click(),
    ]);
    await json.saveAs(OUT + `${kind}.cultiva.json`);
    await page.getByRole("button", { name: "Exportar" }).first().click();
    await page.getByRole("button", { name: /Copiar texto/ }).click();
    await page.waitForTimeout(300);
    writeFileSync(
      OUT + `${kind}.txt`,
      await page.evaluate(() => navigator.clipboard.readText()),
    );
    await page.keyboard.press("Escape");
  }
  await ctx.close();
}

// PDFs A4 como o usuário recebe (sem fundos) e uma cópia por página para a rasterização.
const pageCount = {};
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const kind of KINDS) {
    await page.goto(BASE + "?demo=" + kind);
    await saved(page);
    await settle(page);
    await page.emulateMedia({ media: "print" });
    const print = { preferCSSPageSize: true, printBackground: false };
    await page.pdf({ ...print, path: OUT + `${kind}.pdf` });
    const pdf = readFileSync(OUT + `${kind}.pdf`, "latin1");
    pageCount[kind] = (pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
    for (let n = 1; n <= pageCount[kind]; n++)
      await page.pdf({ ...print, pageRanges: String(n), path: OUT + `${kind}-p${n}.pdf` });
    await page.emulateMedia({ media: "screen" });
  }
  await ctx.close();
}

// Celular emulado: editar, visualizar e exportar; HTML exportado aberto sem rede.
if (!onlyPdf) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();
  for (const kind of KINDS) {
    await page.goto(BASE + "?demo=" + kind);
    await saved(page);
    await page.getByRole("button", { name: "Dispensar aviso" }).tap();
    await settle(page);
    await page.screenshot({ path: OUT + `celular-${kind}-editar.png` });
    await page.getByRole("tab", { name: "Visualizar" }).tap();
    await settle(page);
    await page.screenshot({ path: OUT + `celular-${kind}-visualizar.png` });
    if (kind === "programacao") {
      await page.getByRole("button", { name: "Exportar" }).first().tap();
      await settle(page);
      await page.screenshot({ path: OUT + "celular-programacao-exportar.png" });
      await page.keyboard.press("Escape");
    }
  }
  await ctx.setOffline(true);
  for (const kind of KINDS) {
    await page.goto(pathToFileURL(OUT + `${kind}.html`).href);
    await settle(page);
    await page.screenshot({ path: OUT + `html-${kind}-390.png` });
  }
  await ctx.close();
}
await browser.close();

// Páginas dos PDFs pelo visualizador do Chrome (precisa de janela; fica fora da tela).
const viewer = await chromium.launch({
  channel: "chrome",
  headless: false,
  args: ["--window-position=-2600,0"],
});
for (const kind of KINDS) {
  for (let n = 1; n <= pageCount[kind]; n++) {
    const p = await viewer.newPage({
      viewport: { width: 1500, height: 2122 },
    });
    await p.goto(
      pathToFileURL(OUT + `${kind}-p${n}.pdf`).href +
        "#toolbar=0&navpanes=0&view=Fit",
    );
    await p.waitForTimeout(2200);
    await p.screenshot({ path: OUT + `pdf-${kind}-p${n}.png` });
    await p.close();
  }
}
await viewer.close();
console.log("capturas em", OUT);

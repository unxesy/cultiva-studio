import { test, expect } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { kinds, type Asset } from "../src/domain/project";
const evidence = "test-results/evidencias";
test("Referências de Claire no mesmo render", async ({ page }, info) => {
  test.skip(info.project.name !== "chrome");
  mkdirSync(evidence, { recursive: true });
  for (const kind of kinds) {
    const root = "design/galeria/fixtures/";
    const p = JSON.parse(readFileSync(root + kind + ".json", "utf8"));
    p.assets = p.assets.map(({ file, ...asset }: Asset & { file: string }) => ({
      ...asset,
      dataUrl:
        "data:" +
        asset.mimeType +
        ";base64," +
        readFileSync(root + file).toString("base64"),
    }));
    await page.goto("/");
    await page.locator("input[type=file]").setInputFiles({
      name: "referencia.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(p)),
    });
    await expect(page.locator(".g-cover__title")).toHaveText(p.meta.title);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("tab", { name: "Visualizar" }).click();
    await page.evaluate(() => document.fonts.ready);
    await page
      .locator(".g-doc")
      .screenshot({ path: evidence + "/claire-" + kind + ".png" });
  }
});
test("Inclusão em lote, arquivo inválido e recuperação após recarga", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "chrome");
  test.setTimeout(120000);
  mkdirSync(evidence, { recursive: true });
  await page.goto("/");
  await page.getByText("Começar em branco", { exact: true }).first().click();
  const original = await page.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = 2200;
    c.height = 1800;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(c.width, c.height);
    let seed = 194;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      img.data[i] = seed >>> 24;
      img.data[i + 1] = seed >>> 16;
      img.data[i + 2] = seed >>> 8;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL("image/jpeg", 0.95).split(",")[1];
  });
  const buffer = Buffer.from(original, "base64");
  expect(buffer.length).toBeGreaterThan(3 * 1024 ** 2);
  expect(buffer.length).toBeLessThan(6 * 1024 ** 2);
  const files = Array.from({ length: 10 }, (_, n) => ({
    name: "amostra-" + n + ".jpg",
    mimeType: "image/jpeg",
    buffer,
  }));
  files.splice(3, 0, {
    name: "invalida.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("formato inválido"),
  });
  await page.locator('input[accept^="image/jpeg"]').setInputFiles(files);
  await expect(page.getByText(/invalida.jpg —/)).toBeVisible({
    timeout: 90000,
  });
  await expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
  expect(await page.locator(".g-doc img").count()).toBe(10);
  await page.getByRole("button", { name: "Exportar", exact: true }).click();
  const d = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar projeto" }).click();
  const file = info.outputPath("fotos.json");
  await (await d).saveAs(file);
  const bytes = readFileSync(file);
  const p = JSON.parse(bytes.toString());
  expect(p.assets.length).toBe(10);
  expect(
    p.assets.every((a: Asset) => Math.max(a.width, a.height) === 1600),
  ).toBe(true);
  writeFileSync(
    resolve(evidence, "lote-sintetico.json"),
    JSON.stringify(
      {
        tipo: "10 cópias de uma imagem JPEG sintética",
        origemBytes: buffer.length * 10,
        imagensComprimidasBytes: p.assets.reduce(
          (sum: number, a: Asset) =>
            sum + Buffer.from(a.dataUrl.split(",")[1], "base64").length,
          0,
        ),
        backupBytes: bytes.length,
        imagensReabertas: p.assets.length,
      },
      null,
      2,
    ),
  );
});
test("Biblioteca, selo e exclusão confirmada", async ({ page }) => {
  await page.goto("/?demo=catalogo");
  await page.getByRole("button", { name: "Acabamento" }).click();
  await page.getByText("tinta", { exact: true }).click();
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Confirmar substituição dos dados fictícios" })
    .click();
  await expect(page.locator(".g-demo-flag")).toHaveCount(0);
  await expect(page.locator(".g-doc")).toHaveAttribute("data-pigment", "tinta");
  await page.getByRole("button", { name: "Biblioteca local" }).click();
  await page.getByRole("button", { name: "Duplicar", exact: true }).click();
  await page.getByLabel("Título", { exact: true }).fill("Cópia independente");
  await page.getByRole("button", { name: "Biblioteca local" }).click();
  await expect(
    page.getByRole("button", { name: "Abrir", exact: true }),
  ).toHaveCount(2);
  await page
    .getByRole("button", { name: "Excluir", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Abrir", exact: true }),
  ).toHaveCount(2);
  await page
    .getByRole("button", { name: "Excluir", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Confirmar exclusão" }).click();
  await expect(
    page.getByRole("button", { name: "Abrir", exact: true }),
  ).toHaveCount(1);
});

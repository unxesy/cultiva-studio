import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { type Project } from "../src/domain/project";
test("Backup malformado e falha de importação são atômicos", async ({
  page,
}) => {
  await page.goto("/?demo=programacao");
  await expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
  const url = page.url();
  const original: Project = JSON.parse(
    readFileSync("demos/demo-catalogo.cultiva.json", "utf8"),
  );
  async function upload(p: Project) {
    await page
      .locator('input[aria-label="Arquivo de projeto"]')
      .setInputFiles({
        name: "teste.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(p)),
      });
    await expect(page.getByRole("alert")).toBeVisible();
    expect(page.url()).toBe(url);
    await expect(page.locator(".g-cover__title")).toContainText("Agenda");
    await page.getByLabel("Fechar aviso").click();
  }
  for (const corrupt of [
    { width: 1 },
    { mimeType: "image/png" as const },
    { dataUrl: "data:image/webp;base64,@@@@" },
    {
      dataUrl:
        "data:image/webp;base64," + Buffer.from("<svg/>").toString("base64"),
    },
  ]) {
    const p = structuredClone(original);
    Object.assign(p.assets[0], corrupt);
    await upload(p);
  }
  await page.evaluate(() => {
    IDBObjectStore.prototype.add = () => {
      throw Error("Falha simulada na transação");
    };
  });
  await upload(original);
  await page.getByRole("button", { name: "Biblioteca local" }).click();
  await expect(
    page.getByRole("button", { name: "Abrir", exact: true }),
  ).toHaveCount(1);
});
test("Revisões concorrentes em duas abas preservam o último documento confirmado", async ({
  page,
  context,
}) => {
  await page.goto("/?demo=portfolio");
  await expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
  const other = await context.newPage();
  await other.goto(page.url());
  await expect(other.getByLabel("Título", { exact: true })).toBeVisible();
  await page.getByLabel("Título", { exact: true }).fill("Edição confirmada");
  await expect(
    page.getByText("Salvo neste navegador", { exact: true }),
  ).toBeVisible();
  await other.getByLabel("Título", { exact: true }).fill("Edição paralela");
  await expect(other.getByRole("alert")).toContainText("outra aba");
  await page.reload();
  await expect(page.locator(".g-cover__title")).toHaveText("Edição confirmada");
});
test("Agenda impressa e texto seguem a ordem pública, inclusive sem data e à meia-noite", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const p: Project = JSON.parse(
    readFileSync(
      "testes/fixtures/fixture-agenda-ordenacao.cultiva.json",
      "utf8",
    ),
  );
  p.items.find((i) => i.id === "dia15-19h")!.endTime = "01:00";
  await page.goto("/");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "agenda.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(p)),
    });
  const ids = [
    "dia12-09h",
    "dia12-empate-a",
    "dia12-empate-b",
    "dia12-sem-hora",
    "dia15-19h",
    "sem-data-1",
    "sem-data-2",
  ];
  await expect(page.locator(".g-event")).toHaveCount(ids.length);
  expect(
    await page
      .locator(".g-event")
      .evaluateAll((nodes) => nodes.map((n) => n.id)),
  ).toEqual(ids);
  await page.getByRole("button", { name: "Exportar", exact: true }).click();
  await page.getByRole("button", { name: "Copiar texto" }).click();
  await expect(page.getByText("Texto copiado", { exact: true })).toBeVisible();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain("dia seguinte");
  expect(text).toContain("Horário a confirmar");
  expect(text).not.toContain("Oculta Dia 10");
  const indices = ids.map((id) =>
    text.indexOf(p.items.find((i) => i.id === id)!.title),
  );
  expect(indices.every((n) => n >= 0)).toBe(true);
  expect(indices).toEqual([...indices].sort((a, b) => a - b));
});

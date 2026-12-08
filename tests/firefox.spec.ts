import { test } from "@playwright/test";
import puppeteer from "puppeteer-core";
import { mkdirSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
test("Folhas A4 no Firefox via WebDriver BiDi", async ({ baseURL }) => {
  test.setTimeout(90000);
  const local = () => {
    const folder = readdirSync(".browsers/firefox").sort().at(-1);
    return resolve(".browsers/firefox", folder!, "core/firefox.exe");
  };
  const browser = await puppeteer.launch({
    browser: "firefox",
    headless: true,
    executablePath: process.env.FIREFOX_PATH || local(),
  });
  try {
    const page = await browser.newPage();
    const evidence = "test-results/evidencias";
    mkdirSync(evidence, { recursive: true });
    for (const kind of ["programacao", "catalogo", "portfolio", "estresse"]) {
      await page.goto(
        new URL(kind === "estresse" ? "/" : "?demo=" + kind, baseURL).href,
      );
      if (kind === "estresse") {
        const input = await page.waitForSelector("input[type=file]");
        await input!.uploadFile(
          resolve("testes/fixtures/fixture-estresse-tipografia.cultiva.json"),
        );
      }
      await page.waitForSelector(".g-doc");
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({
        path: evidence + "/" + kind + "-firefox.pdf",
        format: "A4",
        preferCSSPageSize: true,
        printBackground: false,
      });
    }
    console.log(await browser.version());
  } finally {
    await browser.close();
  }
});

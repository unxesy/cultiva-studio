// @vitest-environment happy-dom
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import {
  parseProject,
  visible,
  day,
  asCopy,
  checkSize,
  blank,
  safeUrl,
} from "../src/domain/project";
import { dataBlob } from "../src/domain/images";
import { html, plain } from "../src/export/output";
function fixture(name: string) {
  return JSON.parse(readFileSync("testes/fixtures/" + name, "utf8"));
}
describe("Contrato de intercâmbio", () => {
  for (const f of readdirSync("testes/fixtures").filter((f) =>
    f.includes("invalido"),
  ))
    it("rejeita " + f, () => expect(() => parseProject(fixture(f))).toThrow());
  for (const f of readdirSync("demos"))
    it("copia e verifica as imagens de " + f, () => {
      const p = parseProject(JSON.parse(readFileSync("demos/" + f, "utf8")));
      expect(asCopy(p).id).not.toBe(p.id);
      expect(p.isDemo).toBe(true);
      for (const a of p.assets) {
        expect(dataBlob(a).size).toBeGreaterThan(0);
        expect(() => dataBlob({ ...a, width: a.width + 1 })).toThrow();
      }
    });
  it("ordena por dia, início e posição manual", () => {
    const p = parseProject(fixture("fixture-agenda-ordenacao.cultiva.json"));
    expect(visible(p).map((i) => i.id)).toEqual([
      "dia12-09h",
      "dia12-empate-a",
      "dia12-empate-b",
      "dia12-sem-hora",
      "dia15-19h",
      "sem-data-1",
      "sem-data-2",
    ]);
    expect(day("2026-12-10")).toEqual(["quinta-feira", "10 de dezembro"]);
  });
  it("texto preserva ordem, selo, créditos e campos confirmados", () => {
    const p = parseProject(fixture("fixture-agenda-ordenacao.cultiva.json"));
    p.isDemo = true;
    const text = plain(p);
    expect(text.startsWith("Exemplo · demonstração")).toBe(true);
    const titles = visible(p).map((i) => text.indexOf(i.title));
    expect(titles.every((i) => i >= 0)).toBe(true);
    expect(titles).toEqual([...titles].sort((a, b) => a - b));
    expect(text).not.toMatch(
      /Oculta Dia 10|Composto no CULTIVA Studio|Acessibilidade:/,
    );
  });
  it("permite rascunho e rejeita datas e horários impossíveis", () => {
    const p = blank("programacao");
    expect(parseProject(p)).toEqual(p);
    for (const field of [{ date: "2026-02-30" }, { startTime: "24:01" }])
      expect(() =>
        parseProject({
          ...p,
          items: [{ id: "a", title: "", hidden: false, ...field }],
        }),
      ).toThrow();
  });
  it("confere o limite em bytes e protocolo", () => {
    const p = blank("portfolio");
    p.meta.title = "á".repeat(16 * 1024 * 1024);
    expect(() => checkSize(p)).toThrow();
    expect(safeUrl("https://example.org")).toBe(true);
    expect(safeUrl("javascript:alert(1)")).toBe(false);
  });
  it("exporta texto literal escapado e omite ocultos", () => {
    const p = parseProject(fixture("fixture-estresse-tipografia.cultiva.json"));
    p.items.push({ id: "hidden", title: "NuncaMostrar", hidden: true });
    const page = html(p);
    expect(page).not.toMatch(/<script\b|NuncaMostrar/i);
    expect(page).toContain("&lt;script&gt;");
    expect(page).toContain("Composto no CULTIVA Studio");
  });
});

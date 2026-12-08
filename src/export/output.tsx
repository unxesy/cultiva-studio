import { renderToStaticMarkup } from "react-dom/server";
import { Gallery, demoLabel } from "../render/Gallery";
import type { Project } from "../domain/project";
import sheet from "../render/sheet.css?raw";
import tokens from "../styles/tokens.css?raw";
import gallery from "../render/galeria/galeria.css?raw";
import { fontCss } from "./fonts";
export function html(p: Project) {
  const title = renderToStaticMarkup(<title>{p.meta.title}</title>);
  return (
    '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    title +
    "<style>" +
    fontCss(p.kind === "portfolio") +
    tokens +
    gallery +
    sheet +
    "body{margin:0;background:var(--c-table)}.g-doc{overflow-wrap:anywhere;margin:auto}.g-closing dl{grid-template-columns:minmax(0,auto) minmax(0,1fr)}</style></head><body>" +
    renderToStaticMarkup(<Gallery p={p} />) +
    "</body></html>"
  );
}
export function plain(p: Project) {
  const doc = new DOMParser().parseFromString(
    renderToStaticMarkup(<Gallery p={p} />),
    "text/html",
  );
  doc.querySelectorAll(".g-colophon,.g-demo-flag").forEach((n) => n.remove());
  doc
    .querySelectorAll(
      ".g-day__label,.g-work__head,.g-project__head,.g-cover__byline",
    )
    .forEach((el) => {
      if (el.matches(".g-work__head")) {
        const author = el.querySelector(".g-work__author");
        if (author) el.after(author);
      }
      const content = Array.from(el.childNodes, (n) =>
        n.textContent?.trim(),
      ).filter(Boolean);
      el.textContent = content.join(el.matches(".g-day__label") ? ", " : " · ");
    });
  const parts: string[] = p.isDemo ? [demoLabel] : [];
  function walk(n: Node) {
    if (n.nodeType === 3) {
      const s = n.textContent?.trim();
      if (s) parts.push(s);
      return;
    }
    if (n instanceof Element && n.tagName === "DT") {
      parts.push(
        n.textContent + ": " + (n.nextElementSibling?.textContent || ""),
      );
      return;
    }
    if (n instanceof Element && n.tagName === "DD") return;
    n.childNodes.forEach(walk);
    if (n instanceof Element && n.tagName === "A")
      parts.push(n.getAttribute("href")!);
    if (
      n instanceof Element &&
      ["ARTICLE", "HEADER", "LI", "SECTION"].includes(n.tagName) &&
      parts.at(-1) !== ""
    )
      parts.push("");
  }
  walk(doc.body);
  return parts.join("\n").trim();
}

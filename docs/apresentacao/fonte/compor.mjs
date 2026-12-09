// Composições da apresentação do repositório (Prelo & Sulco).
// Uso, na raiz do projeto, depois de capturar.mjs e recortar.py:
//   node docs/apresentacao/fonte/compor.mjs <pasta-das-capturas>
// Grava os PNGs em docs/apresentacao/. Todas as telas e folhas vêm da aplicação real.
import { chromium } from "@playwright/test";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RAW = resolve(process.argv[2] ?? "capturas") + "/";
const DEST = resolve("docs/apresentacao") + "/";
const url = (p) => pathToFileURL(p).href;
const raw = (name) => url(RAW + name);
const font = (pkg, file) =>
  url(resolve("node_modules/@fontsource-variable", pkg, "files", file));
const brand = (file) => readFileSync(resolve("src/assets/brand", file), "utf8");
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const css = `
@font-face { font-family: Fraunces; font-style: normal; font-weight: 100 900;
  src: url(${font("fraunces", "fraunces-latin-full-normal.woff2")}) format("woff2"); }
@font-face { font-family: Fraunces; font-style: italic; font-weight: 100 900;
  src: url(${font("fraunces", "fraunces-latin-full-italic.woff2")}) format("woff2"); }
@font-face { font-family: Geist; font-weight: 100 900;
  src: url(${font("geist", "geist-latin-wght-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Geist Mono"; font-weight: 100 900;
  src: url(${font("geist-mono", "geist-mono-latin-wght-normal.woff2")}) format("woff2"); }
:root {
  --papel: #f3eee4; --mesa: #e8e0d1; --prova: #fbf8f2; --fio: #d6ccba;
  --contorno: #7d766b; --grafite: #5e5850; --tinta: #1d1a17; --urucum: #b5432a;
  --urucum-claro: #d9603f; --anil: #2e3d6b; --ocre: #7e5a12; --musgo: #43573a;
}
* { box-sizing: border-box; margin: 0; }
body { background: #777; font-family: Geist, sans-serif; color: var(--tinta);
  -webkit-font-smoothing: antialiased; }
section { position: relative; overflow: hidden; margin: 0 0 40px; }
.display { font-family: Fraunces, serif; font-variation-settings: "SOFT" 100, "WONK" 0;
  font-optical-sizing: auto; font-weight: 560; letter-spacing: -0.02em; }
.titulo { font-family: Fraunces, serif; font-variation-settings: "SOFT" 50;
  font-weight: 560; letter-spacing: -0.01em; }
.mono { font-family: "Geist Mono", monospace; text-transform: uppercase;
  letter-spacing: 0.14em; font-size: 11px; }
.fio { position: relative; height: 9px; color: currentColor; }
.fio::before { content: ""; position: absolute; left: 0; right: 8px; top: 0;
  border-top: 1px solid currentColor; }
.fio::after { content: ""; position: absolute; right: 0; top: 0; width: 8px; height: 8px;
  border-top: 1px solid currentColor; border-right: 1px solid currentColor;
  border-top-right-radius: 8px; }
.folha { position: absolute; background: #fff; display: block;
  box-shadow: 0 1px 1px rgba(29,26,23,.10), 0 18px 30px -16px rgba(29,26,23,.45); }
.tela { display: block; width: 100%; }
.celular { position: absolute; border: 7px solid var(--tinta); border-radius: 30px;
  overflow: hidden; background: var(--tinta);
  box-shadow: 0 22px 40px -22px rgba(29,26,23,.55); }
.celular img { display: block; width: 100%; border-radius: 23px; }
.marca svg { display: block; height: 100%; width: auto; }
.ponto { display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  margin-right: 8px; vertical-align: 1px; }
`;

const pigmentos = [
  ["Nº 01", "Catálogo", "var(--anil)", "catalogo"],
  ["Nº 02", "Portfólio", "var(--ocre)", "portfolio"],
  ["Nº 03", "Programação", "var(--musgo)", "programacao"],
];

// 1 · Banner, claro e escuro (880 × 360 CSS px, exportado em 2x).
const banner = (escuro) => {
  const fg = escuro ? "var(--papel)" : "var(--tinta)";
  const muted = escuro ? "var(--fio)" : "var(--grafite)";
  const mesa = escuro ? "#2a2622" : "var(--mesa)";
  return `
<section id="banner-${escuro ? "escuro" : "claro"}" style="width:880px;height:360px;background:${escuro ? "var(--tinta)" : "var(--papel)"};color:${fg}">
  <div style="position:absolute;left:48px;top:42px;width:400px;bottom:30px;display:flex;flex-direction:column">
    <div class="marca" style="height:54px">${brand(escuro ? "lockup-inverse.svg" : "lockup.svg")}</div>
    <h1 class="display" style="margin-top:30px;font-size:29px;line-height:1.1">Uma pequena gráfica editorial para quem faz cultura.</h1>
    <p style="margin-top:12px;font-size:13.5px;line-height:1.5;color:${muted}">Catálogos, portfólios e programações culturais compostos no navegador. Gratuito, sem cadastro, com os dados guardados no seu aparelho.</p>
    <div style="margin-top:auto;color:${fg}"><div class="fio"></div></div>
    <div class="mono" style="margin-top:10px;display:flex;gap:18px;color:${muted};font-size:10px">
      ${pigmentos.map(([n, nome, cor]) => `<span><span class="ponto" style="background:${cor};${escuro ? "box-shadow:0 0 0 1px var(--fio)" : ""}"></span>${nome}</span>`).join("")}
    </div>
  </div>
  <div style="position:absolute;left:488px;top:0;right:0;bottom:0;background:${mesa}"></div>
  <img class="folha" src="${raw("pdf-catalogo-p1-folha.png")}" style="left:518px;top:52px;width:168px">
  <img class="folha" src="${raw("pdf-portfolio-p1-folha.png")}" style="left:684px;top:96px;width:168px">
  <img class="folha" src="${raw("pdf-programacao-p1-folha.png")}" style="left:602px;top:150px;width:168px">
  <span class="mono" style="position:absolute;left:518px;top:28px;color:${muted};font-size:9px">Folhas A4 compostas no Studio</span>
</section>`;
};

// 2 · As três modalidades (880 × 560).
const modalidades = `
<section id="modalidades" style="width:880px;height:560px;background:var(--papel)">
  ${pigmentos
    .map(([n, nome, cor, kind], i) => {
      const x = 36 + i * 278;
      const linha = {
        catalogo: "Obras com imagem inteira, ficha técnica e texto curatorial.",
        portfolio: "Trabalhos com papel, período, resultado e contato.",
        programacao: "Atividades por dia e horário, com local e condições de entrada.",
      }[kind];
      const folha = { catalogo: "p3", portfolio: "p2", programacao: "p1" }[kind];
      return `
  <div style="position:absolute;left:${x}px;top:34px;width:254px">
    <div class="mono" style="color:${cor}">${n}</div>
    <div class="titulo" style="font-size:26px;margin-top:4px">${nome}</div>
    <div style="color:${cor};margin-top:10px"><div class="fio"></div></div>
    <p style="font-size:13px;line-height:1.45;color:var(--grafite);margin-top:6px;height:38px">${linha}</p>
  </div>
  <div style="position:absolute;left:${x}px;top:182px;width:254px;height:344px;background:var(--mesa)"></div>
  <img class="folha" src="${raw(`pdf-${kind}-${folha}-folha.png`)}" style="left:${x + 18}px;top:204px;width:196px">
  <div class="celular" style="left:${x + 136}px;top:300px;width:112px"><img src="${raw(`html-${kind}-390.png`)}"></div>`;
    })
    .join("")}
</section>`;

// 3 · Editor no desktop, com as três regiões nomeadas (880 × 640).
const regioes = [
  ["Estrutura", 0, 280],
  ["Prova", 280, 1120],
  ["Inspetor", 1120, 1440],
];
const editor = `
<section id="editor-desktop" style="width:880px;height:640px;background:var(--mesa)">
  ${regioes
    .map(([nome, a, b]) => {
      const k = 800 / 1440;
      return `<div style="position:absolute;left:${40 + a * k + 6}px;width:${(b - a) * k - 12}px;top:30px">
      <div class="mono" style="color:var(--grafite)">${nome}</div>
      <div style="color:var(--tinta);margin-top:8px"><div class="fio"></div></div></div>`;
    })
    .join("")}
  <div style="position:absolute;left:40px;top:76px;width:800px;border:1px solid var(--contorno);background:var(--papel);box-shadow:0 26px 50px -30px rgba(29,26,23,.55)">
    <div class="mono" style="height:26px;display:flex;align-items:center;padding:0 12px;border-bottom:1px solid var(--fio);color:var(--grafite);font-size:9px;letter-spacing:.1em;text-transform:none">unxesy.github.io/cultiva-studio/?demo=programacao</div>
    <img class="tela" src="${raw("desktop-programacao.png")}">
  </div>
  <p style="position:absolute;left:40px;top:612px;font-size:12px;color:var(--grafite)">Clicar numa atividade na prova abre os mesmos campos no inspetor. A folha muda enquanto você digita.</p>
</section>`;

// 4 · Celular: editar, visualizar e exportar (880 × 600).
const telas = [
  ["celular-programacao-editar.png", "Editar", "Campos do item escolhido no seletor."],
  ["celular-programacao-visualizar.png", "Visualizar", "A folha como o público vai ler."],
  ["celular-programacao-exportar.png", "Exportar", "PDF, página, texto e backup ao alcance do polegar."],
];
const celular = `
<section id="celular" style="width:880px;height:600px;background:var(--papel)">
  ${telas
    .map(([img, nome, linha], i) => {
      const x = 64 + i * 262;
      return `<div class="celular" style="left:${x}px;top:36px;width:226px"><img src="${raw(img)}"></div>
      <div style="position:absolute;left:${x}px;top:534px;width:226px">
        <div class="mono" style="color:var(--musgo)">0${i + 1} · ${nome}</div>
        <p style="font-size:12.5px;color:var(--grafite);margin-top:6px">${linha}</p></div>`;
    })
    .join("")}
</section>`;

// 5 · Materiais exportados (880 × 600).
// Cabeçalho e primeira atividade; a apresentação longa vira reticências.
const texto = readFileSync(RAW + "programacao.txt", "utf8")
  .split(/\r?\n/)
  .map((l) => (l.length > 160 ? "…" : l))
  .slice(0, 16)
  .join("\n");
const jsonKb = Math.round(statSync(RAW + "programacao.cultiva.json").size / 1024);
const materiais = `
<section id="materiais" style="width:880px;height:600px;background:var(--mesa)">
  <div class="mono" style="position:absolute;left:36px;top:30px;color:var(--grafite)">PDF A4</div>
  <img class="folha" src="${raw("pdf-programacao-p1-folha.png")}" style="left:36px;top:58px;width:230px">
  <img class="folha" src="${raw("pdf-programacao-p2-folha.png")}" style="left:180px;top:118px;width:230px">
  <div class="mono" style="position:absolute;left:452px;top:30px;color:var(--grafite)">HTML sem internet</div>
  <div class="celular" style="left:452px;top:58px;width:170px"><img src="${raw("html-programacao-390.png")}"></div>
  <div class="mono" style="position:absolute;left:652px;top:30px;color:var(--grafite)">Texto copiado</div>
  <pre style="position:absolute;left:652px;top:58px;width:200px;height:380px;overflow:hidden;background:var(--prova);border:1px solid var(--fio);padding:12px;font:8.5px/1.45 'Geist Mono',monospace;white-space:pre-wrap;color:var(--tinta)">${esc(texto)}</pre>
  <div style="position:absolute;left:652px;top:458px;width:200px;height:62px;background:var(--papel);border:1px solid var(--contorno);padding:10px 12px">
    <div class="mono" style="font-size:9px;color:var(--grafite)">Backup editável</div>
    <div class="titulo" style="font-size:15px;margin-top:4px">projeto.cultiva.json</div>
    <div style="font-size:11px;color:var(--grafite)">${jsonKb} KB · fotos incluídas</div>
  </div>
  <p style="position:absolute;left:36px;top:560px;font-size:12px;color:var(--grafite)">Saídas reais da demonstração de programação, geradas pelo próprio Studio.</p>
</section>`;

// 6 · Prévia social (1280 × 640, exportada em 1x).
const social = `
<section id="social-preview" style="width:1280px;height:640px;background:var(--papel)">
  <div style="position:absolute;left:80px;top:76px;width:560px;bottom:64px;display:flex;flex-direction:column">
    <div class="marca" style="height:84px">${brand("lockup.svg")}</div>
    <h1 class="display" style="margin-top:44px;font-size:46px;line-height:1.08">Uma pequena gráfica editorial para quem faz cultura.</h1>
    <p style="margin-top:18px;font-size:20px;line-height:1.45;color:var(--grafite)">Catálogos, portfólios e programações culturais. Gratuito, sem cadastro, direto no navegador.</p>
    <div style="margin-top:auto"><div class="fio"></div></div>
    <div class="mono" style="margin-top:14px;font-size:13px;color:var(--grafite)">UNXESY · CULTIVA Studio</div>
  </div>
  <div style="position:absolute;left:720px;top:0;right:0;bottom:0;background:var(--mesa)"></div>
  <img class="folha" src="${raw("pdf-catalogo-p1-folha.png")}" style="left:760px;top:64px;width:240px">
  <img class="folha" src="${raw("pdf-portfolio-p1-folha.png")}" style="left:990px;top:130px;width:240px">
  <img class="folha" src="${raw("pdf-programacao-p1-folha.png")}" style="left:870px;top:236px;width:240px">
</section>`;

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${css}</style></head>
<body>${banner(false)}${banner(true)}${modalidades}${editor}${celular}${materiais}${social}</body></html>`;

// Página gravada junto das capturas: imagens file:// só carregam a partir de file://.
writeFileSync(RAW + "composicoes.html", html);
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 900 } });
await page.goto(url(RAW + "composicoes.html"));
await page.evaluate(() => document.fonts.ready);
for (const id of ["banner-claro", "banner-escuro", "modalidades", "editor-desktop", "celular", "materiais"])
  await page.locator("#" + id).screenshot({ path: DEST + id + ".png" });
const social1x = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: 1400, height: 900 } });
await social1x.goto(url(RAW + "composicoes.html"));
await social1x.evaluate(() => document.fonts.ready);
await social1x.locator("#social-preview").screenshot({ path: DEST + "social-preview.png" });
await browser.close();
console.log("composições em", DEST);

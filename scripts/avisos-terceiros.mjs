// Gera THIRD-PARTY-NOTICES.md com as licenças das dependências incluídas no build.
// Uso: node scripts/avisos-terceiros.mjs
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";

const tree = execSync("npm ls --omit=dev --all --parseable", { encoding: "utf8" })
  .trim()
  .split(/\r?\n/)
  .slice(1);

// Pacotes só de tipos não entram no build.
const typeOnly = (name) => name.startsWith("@types/") || name === "csstype";
const seen = new Map();
for (const dir of tree) {
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  if (typeOnly(pkg.name) || seen.has(pkg.name)) continue;
  const files = readdirSync(dir);
  const file = files.find((f) => /^(licen[cs]e|copying)/i.test(f));
  const notice = files.find((f) => /^notice/i.test(f));
  seen.set(pkg.name, {
    version: pkg.version,
    license: pkg.license,
    text: file ? readFileSync(join(dir, file), "utf8").trim() : null,
    notice: notice ? readFileSync(join(dir, notice), "utf8").trim() : null,
    dir: dir.split(sep).join("/"),
  });
}

const fonts = [...seen.keys()].filter((n) => n.startsWith("@fontsource"));
let out = `# Avisos de terceiros

O build do CULTIVA Studio inclui os pacotes abaixo. Cada um mantém a sua licença original.
Este arquivo é gerado por \`node scripts/avisos-terceiros.mjs\` a partir do \`package-lock.json\`.

| Pacote | Versão | Licença |
| --- | --- | --- |
${[...seen]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([n, p]) => `| \`${n}\` | ${p.version} | ${p.license} |`)
  .join("\n")}

As fontes (${fonts.map((f) => `\`${f}\``).join(", ")}) são distribuídas sob a SIL Open Font License 1.1.
Os textos completos dessas licenças acompanham a aplicação em \`public/licenses/\`.
`;
for (const [name, p] of [...seen].sort(([a], [b]) => a.localeCompare(b))) {
  if (name.startsWith("@fontsource")) continue;
  out += `\n## ${name} ${p.version}\n\nLicença: ${p.license}\n\n`;
  if (p.notice) out += "NOTICE:\n\n```text\n" + p.notice + "\n```\n\n";
  out += p.text ? "```text\n" + p.text + "\n```\n" : "_Sem arquivo de licença no pacote._\n";
}
writeFileSync("THIRD-PARTY-NOTICES.md", out);
console.log(`${seen.size} pacotes em THIRD-PARTY-NOTICES.md`);

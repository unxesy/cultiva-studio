import { renderToStaticMarkup } from "react-dom/server";
import { Gallery } from "../render/Gallery";
import {
  agendaDays,
  day,
  demoLabel,
  publicNumbers,
  publicProject,
  safeUrl,
  type Project,
} from "../domain/project";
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
    "body{margin:0;background:var(--c-table)}</style></head><body>" +
    renderToStaticMarkup(<Gallery p={p} />) +
    "</body></html>"
  );
}
export function plain(source: Project) {
  const p = publicProject(source);
  const m = p.meta;
  const numbers = publicNumbers(p);
  const join = (...values: (string | undefined)[]) =>
    values.filter(Boolean).join(" · ");
  const labeled = (label: string, value?: string) =>
    value ? label + ": " + value : undefined;
  const lines = (...values: (string | undefined)[]) =>
    values.filter(Boolean).join("\n");
  const blocks = [
    lines(
      p.isDemo ? demoLabel : undefined,
      m.title.toLocaleUpperCase("pt-BR"),
      m.initiative,
      m.subtitle,
      m.period,
    ),
    m.introduction,
  ];
  if (p.kind === "programacao") {
    for (const [date, items] of agendaDays(p.items)) {
      const [weekday, label] = date ? day(date) : ["", "Data a confirmar"];
      blocks.push(
        weekday
          ? weekday[0].toLocaleUpperCase("pt-BR") +
              weekday.slice(1) +
              ", " +
              label
          : label,
      );
      for (const item of items) {
        const start = item.startTime;
        const end = item.endTime;
        const time =
          start && end
            ? start + "–" + end + (end < start ? " (dia seguinte)" : "")
            : start || "Horário a confirmar";
        blocks.push(
          lines(
            join(time, item.title),
            join(item.venue, item.category),
            labeled("Entrada", item.admission),
            labeled("Classificação", item.ageRating),
            labeled("Acessibilidade", item.accessibility?.join(", ")),
            item.description,
            item.assetId
              ? labeled("Crédito da imagem", item.credit)
              : undefined,
          ),
        );
      }
    }
  } else {
    for (const item of p.items) {
      const heading = join(numbers.get(item.id), item.title);
      const details =
        p.kind === "catalogo"
          ? [
              item.author,
              labeled("Ano", item.year),
              labeled("Técnica", item.technique),
              labeled("Dimensões", item.dimensions),
              labeled("Categoria", item.category),
            ]
          : [item.role, join(item.period, item.venue), item.highlight];
      blocks.push(
        lines(
          heading,
          ...details,
          item.description,
          item.externalUrl && safeUrl(item.externalUrl)
            ? item.externalUrl
            : undefined,
          item.assetId ? labeled("Crédito da imagem", item.credit) : undefined,
        ),
      );
    }
  }
  if (m.contacts?.length)
    blocks.push(
      lines(
        "Contato",
        ...m.contacts.map((c) =>
          c.label ? labeled(c.label, c.value) : c.value,
        ),
      ),
    );
  blocks.push(
    lines(
      m.coverAssetId ? labeled("Crédito da capa", m.coverCredit) : undefined,
      labeled("Créditos", m.credits),
    ),
  );
  return blocks.filter(Boolean).join("\n\n");
}

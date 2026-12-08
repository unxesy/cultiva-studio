import { z } from "zod";
const optional = z.string().optional(),
  id = z.string().trim().min(1);
export const kinds = ["programacao", "catalogo", "portfolio"] as const;
export type Kind = (typeof kinds)[number];
export const names = {
  programacao: "Programação",
  catalogo: "Catálogo",
  portfolio: "Portfólio",
};
export const units = {
  programacao: "atividade",
  catalogo: "obra",
  portfolio: "trabalho",
};
export const pigments = ["anil", "ocre", "musgo", "tinta"] as const;
const defaults = {
  programacao: "musgo",
  catalogo: "anil",
  portfolio: "ocre",
} as const;
export const limit = 30 * 1024 * 1024;
export const demoLabel = "Exemplo · demonstração";
const date = z.string().date("Data inválida").or(z.literal(""));
export const validDate = (value: string) => date.safeParse(value).success;
export function safeUrl(value: string) {
  try {
    return (
      /^https?:\/\//i.test(value) &&
      ["http:", "https:"].includes(new URL(value).protocol)
    );
  } catch {
    return false;
  }
}
const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido")
  .or(z.literal(""))
  .optional();
const item = z.object({
  id,
  title: z.string(),
  hidden: z.boolean(),
  description: optional,
  assetId: optional,
  alt: optional,
  credit: optional,
  author: optional,
  year: optional,
  technique: optional,
  dimensions: optional,
  category: optional,
  role: optional,
  period: optional,
  venue: optional,
  highlight: optional,
  externalUrl: z
    .string()
    .refine(
      (v) => !v || safeUrl(v),
      "O link deve começar com http:// ou https://",
    )
    .optional(),
  date: date.optional(),
  startTime: time,
  endTime: time,
  admission: optional,
  ageRating: optional,
  accessibility: z.array(z.string()).optional(),
});
const asset = z.object({
  id,
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  width: z.number().int().positive().max(1600),
  height: z.number().int().positive().max(1600),
  dataUrl: z.string(),
});
const metadata = z.object({
  title: z.string(),
  initiative: z.string(),
  subtitle: optional,
  introduction: optional,
  period: optional,
  credits: optional,
  coverAssetId: optional,
  coverAlt: optional,
  coverCredit: optional,
  coverFit: z.enum(["contain", "cover"]).optional(),
  contacts: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional(),
});
const schema = z.object({
  schemaVersion: z.literal(1),
  id,
  kind: z.enum(kinds),
  isDemo: z.boolean().default(false),
  meta: metadata,
  theme: z.object({ style: z.literal("galeria"), pigment: z.enum(pigments) }),
  items: z.array(item),
  assets: z.array(asset),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
});
export type Project = z.infer<typeof schema>;
export type Item = z.infer<typeof item>;
export type Asset = z.infer<typeof asset>;
export function parseProject(input: unknown) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const e = result.error.issues[0];
    throw Error(
      "Arquivo incompatível (" +
        e.path.join(".") +
        "). " +
        (e.path.includes("externalUrl")
          ? "Use um link HTTP ou HTTPS."
          : "Confira a versão e o formato do campo."),
    );
  }
  const p = result.data;
  const specific = {
    programacao: [
      "date",
      "startTime",
      "endTime",
      "venue",
      "category",
      "admission",
      "ageRating",
      "accessibility",
    ],
    catalogo: ["author", "year", "technique", "dimensions", "category"],
    portfolio: ["role", "period", "venue", "highlight", "externalUrl"],
  };
  const allowed = new Set([
    "id",
    "title",
    "hidden",
    "description",
    "assetId",
    "alt",
    "credit",
    ...specific[p.kind],
  ]);
  if (p.items.some((i) => Object.keys(i).some((k) => !allowed.has(k))))
    throw Error("Campo de item incompatível com a modalidade.");
  for (const rows of [p.items, p.assets])
    if (new Set(rows.map((r) => r.id)).size !== rows.length)
      throw Error("Identificador duplicado no arquivo.");
  const ids = new Set(p.assets.map((a) => a.id));
  for (const ref of [p.meta.coverAssetId, ...p.items.map((i) => i.assetId)])
    if (ref && !ids.has(ref)) throw Error("Imagem referenciada ausente.");
  return p;
}
export function blank(kind: Kind): Project {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    id: crypto.randomUUID(),
    kind,
    isDemo: false,
    meta: { title: "", initiative: "" },
    theme: { style: "galeria", pigment: defaults[kind] },
    items: [],
    assets: [],
    createdAt: now,
    updatedAt: now,
  };
}
export function asCopy(p: Project): Project {
  const now = new Date().toISOString();
  return { ...p, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
}
export function visible(p: Project) {
  const items = p.items.filter((i) => !i.hidden);
  const compare = (a?: string, b?: string) => {
    if (!a) return b ? 1 : 0;
    if (!b) return -1;
    return a.localeCompare(b);
  };
  if (p.kind === "programacao")
    items.sort(
      (a, b) =>
        compare(a.date, b.date) ||
        (a.date ? compare(a.startTime, b.startTime) : 0),
    );
  return items;
}
export function day(date: string) {
  const d = new Date(date + "T12:00:00");
  return [
    d.toLocaleDateString("pt-BR", { weekday: "long" }),
    d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" }),
  ];
}
export function publicNumbers(p: Project) {
  return new Map(
    visible(p).map((item, index) => [
      item.id,
      "Nº " + String(index + 1).padStart(2, "0"),
    ]),
  );
}
export function agendaDays(items: Item[]) {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const date = item.date || "";
    const group = groups.get(date);
    if (group) group.push(item);
    else groups.set(date, [item]);
  }
  return groups;
}
export function publicProject(p: Project): Project {
  function clean<T extends object>(row: T): T {
    return Object.fromEntries(
      Object.entries(row).flatMap(([k, v]) =>
        typeof v === "string" ? (v.trim() ? [[k, v.trim()]] : []) : [[k, v]],
      ),
    ) as T;
  }
  const meta = clean({
    ...p.meta,
    contacts: p.meta.contacts
      ?.map((c) => ({ label: c.label.trim(), value: c.value.trim() }))
      .filter((c) => c.value),
  });
  const items = visible(p).map((i) =>
    clean({
      ...i,
      accessibility: i.accessibility?.map((s) => s.trim()).filter(Boolean),
    }),
  );
  return collect({
    ...p,
    meta: {
      ...meta,
      title: meta.title || "",
      initiative: meta.initiative || "",
    },
    items: items.map((i) => ({ ...i, title: i.title || "" })),
  });
}
export function checkSize(p: Project) {
  const metadata = {
    ...p,
    assets: p.assets.map((a) => ({ ...a, dataUrl: "" })),
  };
  const bytes =
    new Blob([JSON.stringify(metadata)]).size +
    p.assets.reduce((n, a) => n + a.dataUrl.length, 0);
  if (bytes > limit)
    throw Error("O projeto excede 30 MiB. Reduza o tamanho das imagens.");
}
export function collect(p: Project) {
  const ids = new Set([p.meta.coverAssetId, ...p.items.map((i) => i.assetId)]);
  return { ...p, assets: p.assets.filter((a) => ids.has(a.id)) };
}

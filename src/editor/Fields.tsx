import { useId } from "react";
import { ImagePlus } from "lucide-react";
import { safeUrl, validDate, type Project, type Item } from "../domain/project";
import { queuePhotos, updateDraft, useStudio } from "../storage/store";
export type Change = (fn: (p: Project) => Project) => void;
export function Field({
  name,
  value = "",
  change,
  type = "text",
  required = false,
  draftKey,
}: {
  name: string;
  value?: string;
  change: (v: string) => void;
  type?: string;
  required?: boolean;
  draftKey?: string;
}) {
  const errorId = useId();
  const draft = useStudio((s) => (draftKey ? s.drafts[draftKey] : undefined));
  const props = {
    value: draft?.value ?? value,
    "aria-invalid": draft ? true : undefined,
    "aria-describedby": draft ? errorId : undefined,
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      const raw = e.target.value;
      const next = type === "url" ? raw.trim() : raw;
      let message: string | undefined;
      if (type === "url" && next && !safeUrl(next))
        message = "Informe um link HTTP ou HTTPS.";
      if (
        type === "date" &&
        (!validDate(next) ||
          (e.target instanceof HTMLInputElement && e.target.validity.badInput))
      )
        message = "Informe uma data válida com ano de quatro dígitos.";
      if (draftKey) updateDraft(draftKey, raw, message);
      if (!message) change(next);
    },
  };
  return (
    <label>
      {name}
      {!required && <small> (opcional)</small>}
      {type === "area" ? (
        <textarea {...props} />
      ) : (
        <input type={type} {...props} />
      )}
      {draft && <span id={errorId}>{draft.message}</span>}
    </label>
  );
}
export function ImageField({
  p,
  item,
  change,
}: {
  p: Project;
  item?: Item;
  change: Change;
}) {
  const id = item?.id;
  const ref = item ? item.assetId : p.meta.coverAssetId;
  const asset = p.assets.find((a) => a.id === ref);
  function update(doc: Project, fields: Record<string, string | undefined>) {
    return item
      ? {
          ...doc,
          items: doc.items.map((i) => (i.id === id ? { ...i, ...fields } : i)),
        }
      : { ...doc, meta: { ...doc.meta, ...fields } };
  }
  function add(files: File[]) {
    queuePhotos(p.id, id, files);
  }
  return (
    <fieldset
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void add(Array.from(e.dataTransfer.files));
      }}
    >
      <legend>{item ? "Imagem" : "Imagem de capa"}</legend>
      {asset && (
        <img className="thumb" src={asset.dataUrl} alt="Miniatura da imagem" />
      )}
      <label className="file">
        <ImagePlus size={18} />
        {asset ? "Trocar imagem" : "Adicionar imagem"}
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            void add(Array.from(e.target.files || []));
            e.target.value = "";
          }}
        />
      </label>
      <small>JPEG, PNG ou WebP. Fotos adicionais criam itens.</small>
      {asset && (
        <>
          <button
            onClick={() =>
              change((doc) =>
                update(
                  doc,
                  item
                    ? { assetId: undefined, alt: undefined, credit: undefined }
                    : {
                        coverAssetId: undefined,
                        coverAlt: undefined,
                        coverCredit: undefined,
                      },
                ),
              )
            }
          >
            Remover imagem
          </button>
          <Field
            name="Descrição da imagem"
            required
            value={item ? item.alt : p.meta.coverAlt}
            change={(v) =>
              change((doc) => update(doc, { [item ? "alt" : "coverAlt"]: v }))
            }
          />
          <Field
            name="Crédito da imagem"
            value={item ? item.credit : p.meta.coverCredit}
            change={(v) =>
              change((doc) =>
                update(doc, { [item ? "credit" : "coverCredit"]: v }),
              )
            }
          />
          {!item && (
            <label>
              <input
                type="checkbox"
                checked={p.meta.coverFit === "cover"}
                onChange={(e) =>
                  change((doc) =>
                    update(doc, {
                      coverFit: e.target.checked ? "cover" : "contain",
                    }),
                  )
                }
              />{" "}
              Recortar para preencher a capa
            </label>
          )}
        </>
      )}
    </fieldset>
  );
}
const fields: Record<Project["kind"], [keyof Item, string, string?][]> = {
  programacao: [
    ["date", "Data", "date"],
    ["startTime", "Início", "time"],
    ["endTime", "Fim", "time"],
    ["venue", "Local"],
    ["category", "Categoria"],
    ["admission", "Entrada"],
    ["ageRating", "Classificação"],
  ],
  catalogo: [
    ["author", "Autoria"],
    ["year", "Ano"],
    ["technique", "Técnica"],
    ["dimensions", "Dimensões"],
    ["category", "Categoria"],
  ],
  portfolio: [
    ["role", "Sua participação"],
    ["period", "Período"],
    ["venue", "Local"],
    ["highlight", "Destaque ou resultado"],
    ["externalUrl", "Link", "url"],
  ],
};
export function Content({
  p,
  selection,
  item,
  change,
}: {
  p: Project;
  selection: string;
  item?: Item;
  change: Change;
}) {
  const meta = (k: keyof Project["meta"], v: unknown) =>
    change((d) => ({ ...d, meta: { ...d.meta, [k]: v } }));
  const field = (
    key:
      | "title"
      | "initiative"
      | "period"
      | "subtitle"
      | "introduction"
      | "credits",
    name: string,
    type = "text",
  ) => (
    <Field
      key={key}
      name={name}
      type={type}
      required={key === "title" || key === "initiative"}
      value={p.meta[key]}
      change={(v) => meta(key, v)}
    />
  );
  if (item) {
    const edit = (k: keyof Item, v: unknown) =>
      change((d) => ({
        ...d,
        items: d.items.map((i) => (i.id === item.id ? { ...i, [k]: v } : i)),
      }));
    return (
      <>
        <Field
          name="Título"
          required
          value={item.title}
          change={(v) => edit("title", v)}
        />
        {fields[p.kind].map(([key, name, type]) => (
          <Field
            key={key}
            name={name}
            type={type}
            draftKey={item.id + ":" + key}
            value={item[key] as string}
            change={(v) => edit(key, v)}
          />
        ))}
        {p.kind === "programacao" && (
          <>
            {item.date ? (
              <small>
                {new Date(item.date + "T12:00:00").toLocaleDateString("pt-BR", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </small>
            ) : (
              <small>Vai para “Data a confirmar”.</small>
            )}
            {item.endTime && !item.startTime && (
              <small>Informe o início para exibir o fim.</small>
            )}
            {item.startTime &&
              item.endTime &&
              item.endTime < item.startTime && (
                <small>Termina no dia seguinte.</small>
              )}
            <Field
              name="Acessibilidade"
              type="area"
              value={item.accessibility?.join("\n")}
              change={(v) => edit("accessibility", v.split("\n"))}
            />
            <small>Inclua apenas recursos confirmados, um por linha.</small>
          </>
        )}
        <Field
          name={p.kind === "catalogo" ? "Texto curatorial" : "Descrição"}
          type="area"
          value={item.description}
          change={(v) => edit("description", v)}
        />
        <ImageField p={p} item={item} change={change} />
      </>
    );
  }
  if (selection === "intro")
    return field("introduction", "Apresentação", "area");
  if (selection === "closing") {
    const rows = p.meta.contacts || [];
    return (
      <>
        {rows.map((c, i) => (
          <fieldset key={i}>
            <legend>Contato {i + 1}</legend>
            {(["label", "value"] as const).map((k) => (
              <Field
                key={k}
                name={k === "label" ? "Rótulo" : "Valor"}
                value={c[k]}
                change={(v) =>
                  meta(
                    "contacts",
                    rows.map((row, n) => (n === i ? { ...row, [k]: v } : row)),
                  )
                }
              />
            ))}
            <button
              onClick={() =>
                meta(
                  "contacts",
                  rows.filter((_, n) => n !== i),
                )
              }
            >
              Remover contato
            </button>
          </fieldset>
        ))}
        <button
          onClick={() => meta("contacts", [...rows, { label: "", value: "" }])}
        >
          Adicionar contato
        </button>
        {field("credits", "Créditos", "area")}
      </>
    );
  }
  return (
    <>
      {field("title", "Título")}
      {field("subtitle", "Subtítulo")}
      {field("initiative", "Iniciativa")}
      {field("period", "Período")}
      <ImageField p={p} change={change} />
    </>
  );
}

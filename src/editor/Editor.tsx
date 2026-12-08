import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Library,
  Plus,
  Printer,
  Copy,
  FileCode,
  Info,
  X,
} from "lucide-react";
import {
  names,
  units,
  pigments,
  blank,
  visible,
  publicNumbers,
  type Project,
} from "../domain/project";
import { useStudio, set, save, updateDraft } from "../storage/store";
import { Content, type Change } from "./Fields";
import { useDeleteDialog } from "./DeleteDialog";
import { Proof } from "./Proof";
import { backup, download } from "../export/download";
import symbol from "../assets/brand/symbol-medium.svg";
import css from "./Studio.module.css";
import tokens from "../../design/tokens.json";
export function Editor({
  p,
  busy,
  home,
  importer,
  open,
}: {
  p: Project;
  busy: boolean;
  home: () => void;
  importer: () => void;
  open: (p: Project) => void;
}) {
  const { confirmDelete, deletionDialog } = useDeleteDialog();
  const { selected, status, mediaPending, drafts } = useStudio();
  const [finish, setFinish] = useState(false),
    [preview, setPreview] = useState(false),
    [banner, setBanner] = useState(true),
    [fallback, setFallback] = useState(""),
    [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    proof = useRef<HTMLDivElement>(null);
  const item = p.items.find((i) => "item:" + i.id === selected),
    unit = units[p.kind],
    section = selected || "cover";
  const choose = (s: string) => {
    set({ selected: s });
    setFinish(false);
  };
  const change: Change = (fn) => {
    try {
      const current = useStudio.getState().project;
      if (current?.id === p.id) void save(fn(current));
    } catch (e) {
      set({ error: (e as Error).message });
    }
  };
  const add = () => {
    const i = { id: crypto.randomUUID(), title: "", hidden: false };
    change((d) => ({ ...d, items: [...d.items, i] }));
    choose("item:" + i.id);
  };
  const numbers = publicNumbers(p);
  const hasDrafts = Object.keys(drafts).length > 0;
  const saveStatus = mediaPending
    ? "Processando fotos… (" + mediaPending + ")"
    : status === "Não foi possível salvar" || status === "Salvando…"
      ? status
      : hasDrafts
        ? "Campos pendentes"
        : status;
  const choices = [
    ["cover", "Capa"],
    ["intro", "Apresentação"],
    ...p.items.map((i) => [
      "item:" + i.id,
      (numbers.get(i.id) || "Oculto") +
        " · " +
        (i.title.trim() || "Sem título"),
    ]),
    ["closing", "Contato e créditos"],
  ];
  const jump = () => {
    if (item)
      Array.from(proof.current?.querySelectorAll("[id]") || [])
        .find((el) => el.id === item.id)
        ?.scrollIntoView({ block: "start" });
  };
  useEffect(() => {
    if (preview) jump();
  }, [preview, selected]);
  const move = (delta: number) => {
    if (!item) return;
    change((d) => {
      const items = [...d.items];
      const index = items.findIndex((i) => i.id === item.id);
      if (index < 0 || !items[index + delta]) return d;
      const [entry] = items.splice(index, 1);
      items.splice(index + delta, 0, entry);
      return { ...d, items };
    });
  };
  const exportAction = async (action: string) => {
    try {
      if (action === "backup") {
        backup(p);
        dialog.current?.close();
        return;
      }
      if (mediaPending || hasDrafts) {
        dialog.current?.close();
        return;
      }
      const missingCover = p.meta.coverAssetId && !p.meta.coverAlt?.trim();
      const missing = visible(p).find((i) => i.assetId && !i.alt?.trim());
      if (missingCover || missing) {
        choose(missingCover ? "cover" : "item:" + missing!.id);
        setPreview(false);
        dialog.current?.close();
        set({ error: "Preencha a descrição da imagem antes de exportar." });
        return;
      }
      if (action === "pdf") {
        dialog.current?.close();
        window.print();
      } else if (action === "html") {
        download(
          (await import("../export/output")).html(p),
          (p.meta.title.trim() || "Material") + ".html",
          "text/html",
        );
        dialog.current?.close();
      } else {
        const text = (await import("../export/output")).plain(p);
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 4000);
          dialog.current?.close();
        } catch {
          setFallback(text);
        }
      }
    } catch (e) {
      dialog.current?.close();
      set({ error: "Falha ao exportar. " + (e as Error).message });
    }
  };
  function showExport() {
    setFallback("");
    dialog.current?.showModal();
  }
  return (
    <div
      className={css.studio}
      inert={busy}
      data-view={preview ? "preview" : "edit"}
    >
      <header className={css.bar} data-ui>
        <button
          onClick={home}
          aria-label="Biblioteca local"
          title="Biblioteca local"
        >
          <Library size={18} />
        </button>
        <img src={symbol} width="32" alt="CULTIVA" />
        <strong>{p.meta.title || "Sem título"}</strong>
        <small>{names[p.kind]}</small>
        <span role="status" className={css.status}>
          {saveStatus === "Salvo neste navegador" && (
            <Check size={14} aria-hidden="true" />
          )}
          {saveStatus}
        </span>
        <button className={css.primary} onClick={showExport}>
          <Download size={17} />
          Exportar
        </button>
      </header>
      {p.isDemo && banner && (
        <div className={css.banner} data-ui>
          <Info size={16} />
          <span>
            Este é um exemplo. Suas alterações ficam em uma cópia local.
          </span>
          <button onClick={() => open(blank(p.kind))}>Começar em branco</button>
          <button aria-label="Dispensar aviso" onClick={() => setBanner(false)}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      <div className={css.workspace}>
        <aside className={css.structure} aria-label="Estrutura" data-ui>
          <h2>Estrutura</h2>
          {choices.map(([id, label], n) => (
            <div key={id}>
              {n === 2 && (
                <>
                  <h3>
                    {unit.charAt(0).toUpperCase() + unit.slice(1)}s ·{" "}
                    {p.items.length}
                  </h3>
                  {p.kind === "programacao" && (
                    <p>Na folha, as atividades aparecem por dia e horário.</p>
                  )}
                </>
              )}
              <button
                aria-current={section === id}
                title={label}
                onClick={() => choose(id)}
              >
                {label}
              </button>
            </div>
          ))}
          <button onClick={add}>
            <Plus size={16} />
            Adicionar {unit}
          </button>
        </aside>
        <main className={css.proof} ref={proof}>
          <Proof
            addImage={(id) => {
              choose("item:" + id);
              setPreview(false);
              requestAnimationFrame(() =>
                document
                  .querySelector<HTMLInputElement>(
                    'input[accept^="image/jpeg"]',
                  )
                  ?.focus(),
              );
            }}
            p={p}
            selected={item?.id}
            select={(id) => {
              choose("item:" + id);
              setPreview(false);
            }}
          />
        </main>
        <aside className={css.inspector} aria-label="Inspetor" data-ui>
          <label className={css.selector}>
            Estrutura
            <select value={section} onChange={(e) => choose(e.target.value)}>
              {choices.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button className={css.mobileAdd} onClick={add}>
            Adicionar {unit}
          </button>
          <div className={css.tabs}>
            <button aria-pressed={!finish} onClick={() => setFinish(false)}>
              Conteúdo
            </button>
            <button aria-pressed={finish} onClick={() => setFinish(true)}>
              Acabamento
            </button>
          </div>
          {finish ? (
            <>
              <h2>Galeria</h2>
              <p>Folha editorial com tipografia, imagens e fichas.</p>
              <fieldset>
                <legend>Pigmento</legend>
                <div className={css.swatches}>
                  {pigments.map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name="pigment"
                        checked={p.theme.pigment === v}
                        onChange={() =>
                          change((d) => ({
                            ...d,
                            theme: { ...d.theme, pigment: v },
                          }))
                        }
                      />
                      <span style={{ background: "var(--pigment-" + v + ")" }}>
                        {p.theme.pigment === v && <Check size={17} />}
                      </span>
                      <b>{v}</b>
                      <small>{tokens.color.raw[v]}</small>
                    </label>
                  ))}
                </div>
              </fieldset>
              {p.isDemo && (
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Confirma que substituiu todos os dados fictícios? O selo de demonstração será removido.",
                      )
                    )
                      change((d) => ({ ...d, isDemo: false }));
                  }}
                >
                  Confirmar substituição dos dados fictícios
                </button>
              )}
            </>
          ) : (
            <>
              <h2>
                {item
                  ? item.title || "Nova edição"
                  : choices.find((c) => c[0] === section)?.[1]}
              </h2>
              {item && (
                <div className={css.actions}>
                  <button
                    aria-label="Subir"
                    disabled={p.items[0] === item}
                    onClick={() => move(-1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    aria-label="Descer"
                    disabled={p.items.at(-1) === item}
                    onClick={() => move(1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    onClick={() => {
                      const id = crypto.randomUUID();
                      change((d) => {
                        const index = d.items.findIndex(
                          (i) => i.id === item.id,
                        );
                        if (index < 0) return d;
                        const items = [...d.items];
                        items.splice(index + 1, 0, { ...items[index], id });
                        return { ...d, items };
                      });
                      choose("item:" + id);
                    }}
                  >
                    Duplicar
                  </button>
                  <button
                    onClick={() =>
                      change((d) => ({
                        ...d,
                        items: d.items.map((i) =>
                          i.id === item.id ? { ...i, hidden: !i.hidden } : i,
                        ),
                      }))
                    }
                  >
                    {item.hidden ? "Mostrar" : "Ocultar"}
                  </button>
                  <button
                    onClick={async () => {
                      if (await confirmDelete(item.title)) {
                        let next: string | undefined;
                        change((d) => {
                          const index = d.items.findIndex(
                            (i) => i.id === item.id,
                          );
                          if (index < 0) return d;
                          const items = d.items.filter((i) => i.id !== item.id);
                          next = items[Math.min(index, items.length - 1)]?.id;
                          return { ...d, items };
                        });
                        for (const key of ["date", "externalUrl"])
                          updateDraft(item.id + ":" + key, "");
                        choose(next ? "item:" + next : "cover");
                        requestAnimationFrame(() => {
                          const el = document.querySelector<HTMLButtonElement>(
                            "aside button[aria-current=true]",
                          );
                          if (el?.offsetWidth) el.focus();
                          else document.querySelector("select")?.focus();
                        });
                      }
                    }}
                  >
                    Excluir
                  </button>
                </div>
              )}
              <Content
                key={section}
                p={p}
                selection={section}
                item={item}
                change={change}
              />
            </>
          )}
          <hr />
          <button onClick={importer}>Importar projeto</button>
        </aside>
      </div>
      <nav
        className={css.mobileTabs}
        data-ui
        aria-label="Modo do editor"
        role="tablist"
      >
        <button
          role="tab"
          aria-selected={!preview}
          onClick={() => setPreview(false)}
        >
          Editar
        </button>
        <button
          role="tab"
          aria-selected={preview}
          onClick={() => setPreview(true)}
        >
          Visualizar
        </button>
      </nav>
      {copied && (
        <div data-ui className={css.toast} role="status">
          Texto copiado
        </div>
      )}
      {deletionDialog}
      <dialog data-ui ref={dialog} className={css.dialog}>
        <h2>Exportar</h2>
        {fallback ? (
          <label>
            Copie manualmente (Ctrl+C ou toque longo).
            <textarea
              readOnly
              value={fallback}
              ref={(el) => {
                if (el) {
                  el.focus();
                  el.select();
                }
              }}
            />
          </label>
        ) : (
          <>
            {(mediaPending > 0 || hasDrafts) && (
              <p>
                {mediaPending > 0
                  ? "Aguarde as fotos para exportar a folha."
                  : "Corrija os campos pendentes para exportar a folha."}
                {" O backup inclui os dados válidos do projeto."}
              </p>
            )}
            {(
              [
                [
                  Printer,
                  "pdf",
                  "Imprimir ou salvar PDF",
                  "Na impressão do navegador, escolha Salvar como PDF.",
                ],
                [
                  FileCode,
                  "html",
                  "Baixar página",
                  "Um arquivo HTML que abre sem internet.",
                ],
                [Copy, "text", "Copiar texto", "Para colar numa mensagem."],
                [
                  Download,
                  "backup",
                  "Baixar projeto",
                  "Backup editável em .cultiva.json.",
                ],
              ] as const
            ).map(([Icon, id, title, description]) => (
              <button
                key={id}
                disabled={id !== "backup" && (mediaPending > 0 || hasDrafts)}
                onClick={() => void exportAction(id)}
              >
                <Icon size={20} />
                <span>
                  {title}
                  <small>{description}</small>
                </span>
              </button>
            ))}
            <p>
              Em um navegador de mensagens, abra a página no navegador do
              aparelho para imprimir.
            </p>
          </>
        )}
        <button onClick={() => dialog.current?.close()}>Fechar</button>
      </dialog>
    </div>
  );
}

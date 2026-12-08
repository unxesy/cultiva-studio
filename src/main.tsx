import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./styles/tokens.css";
import "./styles/base.css";
import "./render/galeria/galeria.css";
import "./render/sheet.css";
import { createRoot } from "react-dom/client";
import { useEffect, useRef, useState } from "react";
import {
  kinds,
  asCopy,
  validDate,
  type Project,
  type Kind,
} from "./domain/project";
import { importFile } from "./domain/images";
import {
  set,
  useStudio,
  load,
  save,
  insertCopy,
  settled,
  pendingEdits,
} from "./storage/store";
import { Start } from "./editor/Start";
import { Editor } from "./editor/Editor";
import { backup } from "./export/download";
import css from "./editor/Studio.module.css";
const sources = import.meta.glob("../demos/*.json", {
  query: "?url",
  import: "default",
}) as Record<string, () => Promise<string>>;
const error = (s: string) => set({ error: s });
function route(id?: string) {
  const url = new URL(location.href);
  url.search = "";
  if (id) url.searchParams.set("projeto", id);
  history.replaceState(null, "", url);
}
function open(p: Project, existing = false) {
  const drafts: ReturnType<typeof useStudio.getState>["drafts"] = {};
  const items = p.items.map((item) => {
    if (!item.date || validDate(item.date)) return item;
    drafts[item.id + ":date"] = {
      value: item.date,
      message:
        "Data recuperada da versão anterior. Informe um ano de quatro dígitos.",
    };
    return { ...item, date: undefined };
  });
  p = { ...p, items };
  set({
    selected: "cover",
    error: "",
    writeError: "",
    mediaErrors: [],
    drafts,
  });
  if (existing) set({ project: p, status: "Salvo neste navegador" });
  else void save(p);
  route(p.id);
}
async function demo(kind: Kind) {
  const url = await sources["../demos/demo-" + kind + ".cultiva.json"]();
  const res = await fetch(url);
  if (!res.ok) throw Error("Não foi possível carregar o exemplo.");
  open(asCopy(await importFile(new File([await res.blob()], "exemplo.json"))));
}
async function canLeave() {
  if (useStudio.getState().mediaPending) return false;
  await settled();
  const state = useStudio.getState();
  return (
    !state.project ||
    !pendingEdits(state) ||
    confirm("Sair e descartar as edições que ficaram somente nesta aba?")
  );
}
function App() {
  const {
      project,
      error: message,
      writeError,
      mediaErrors,
      drafts,
    } = useStudio(),
    input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const shouldProtect = useStudio(
    (state) => !!state.project && pendingEdits(state),
  );
  useEffect(() => {
    if (!shouldProtect) return;
    const protect = (event: BeforeUnloadEvent) => {
      if (!pendingEdits(useStudio.getState())) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [shouldProtect]);
  async function run(fn: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      error((e as Error).message);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const k = q.get("demo") as Kind;
    if (kinds.includes(k)) void run(() => demo(k));
    else if (!q.has("demo") && q.has("projeto"))
      void run(async () => open(await load(q.get("projeto")!), true));
  }, []);
  const importer = () => input.current?.click();
  return (
    <>
      <input
        hidden
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="Arquivo de projeto"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f)
            void run(async () => {
              const p = asCopy(await importFile(f));
              if (!(await canLeave())) return;
              await insertCopy(p);
              open(p, true);
            });
        }}
      />
      {message && (
        <div data-ui className={css.error} role="alert">
          {message}
          <button aria-label="Fechar aviso" onClick={() => error("")}>
            ×
          </button>
        </div>
      )}
      {project && writeError && (
        <div data-ui className={css.error} role="alert">
          {writeError}
          <button
            onClick={() => {
              try {
                backup(project);
              } catch (e) {
                error((e as Error).message);
              }
            }}
          >
            Baixar backup (.cultiva.json)
          </button>
          <button onClick={() => void save(useStudio.getState().project!)}>
            Tentar salvar
          </button>
        </div>
      )}
      {project && mediaErrors.length > 0 && (
        <div data-ui className={css.error} role="alert">
          <div>
            Fotos recusadas
            <ul>
              {mediaErrors.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          </div>
          <button onClick={() => set({ mediaErrors: [] })}>
            Dispensar avisos das fotos
          </button>
        </div>
      )}
      {project && Object.keys(drafts).length > 0 && (
        <div data-ui className={css.error}>
          Corrija os campos pendentes ou descarte seus valores. O backup usa
          somente os dados válidos.
          <button onClick={() => set({ drafts: {} })}>
            Descartar valores inválidos
          </button>
        </div>
      )}
      {busy && (
        <p data-ui role="status">
          Abrindo projeto…
        </p>
      )}
      {project ? (
        <Editor
          key={project.id}
          busy={busy}
          p={project}
          importer={importer}
          open={(p) =>
            void run(async () => {
              if (await canLeave()) open(p);
            })
          }
          home={() =>
            void run(async () => {
              if (!(await canLeave())) return;
              set({
                project: undefined,
                error: "",
                writeError: "",
                mediaErrors: [],
                drafts: {},
              });
              route();
            })
          }
        />
      ) : (
        <Start
          busy={busy}
          open={open}
          demo={(k) => void run(() => demo(k))}
          error={error}
          importer={importer}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

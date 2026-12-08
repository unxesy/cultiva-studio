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
import { kinds, asCopy, type Project, type Kind } from "./domain/project";
import { importFile } from "./domain/images";
import {
  set,
  useStudio,
  load,
  save,
  insertCopy,
  settled,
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
  set({ selected: "cover", error: "" });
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
  await settled();
  return (
    !useStudio.getState().project ||
    useStudio.getState().status !== "Não foi possível salvar" ||
    confirm("Sair sem salvar a edição em memória?")
  );
}
function App() {
  const { project, error: message, status } = useStudio(),
    input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      error((e as Error).message);
    } finally {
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
          {project && status === "Não foi possível salvar" && (
            <button onClick={() => backup(project)}>
              Baixar backup (.cultiva.json)
            </button>
          )}
          <button aria-label="Fechar aviso" onClick={() => error("")}>
            ×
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
          p={project}
          importer={importer}
          open={async (p) => {
            if (await canLeave()) open(p);
          }}
          home={async () => {
            if (!(await canLeave())) return;
            set({ project: undefined, error: "" });
            route();
          }}
        />
      ) : (
        <Start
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

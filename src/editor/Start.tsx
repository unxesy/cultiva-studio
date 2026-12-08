import { useEffect, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import logo from "../assets/brand/lockup.svg";
import {
  asCopy,
  blank,
  kinds,
  names,
  type Project,
  type Kind,
} from "../domain/project";
import { list, load, remove } from "../storage/store";
import { backup } from "../export/download";
import css from "./Studio.module.css";
const descriptions = {
  programacao: "Reúna dias, horários e locais das atividades.",
  catalogo: "Apresente obras, autorias e fichas técnicas.",
  portfolio: "Conte sua trajetória por meio dos seus trabalhos.",
};
export function Start({
  open,
  demo,
  importer,
  error,
}: {
  open: (p: Project, existing?: boolean) => void;
  demo: (kind: Kind) => void;
  importer: () => void;
  error: (s: string) => void;
}) {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof list>>>([]);
  useEffect(() => {
    list()
      .then(setRows)
      .catch(() => error("A biblioteca local está indisponível."));
  }, [error]);
  return (
    <main className={css.home}>
      <header>
        <img src={logo} height="56" alt="CULTIVA Studio" />
      </header>
      <hr className="fio" />
      <h1>O que você quer montar?</h1>
      <div className={css.cards}>
        {(
          ["catalogo", "portfolio", "programacao"] as (typeof kinds)[number][]
        ).map((k) => (
          <section key={k} className={css.card}>
            <span
              className={css.dot}
              style={{
                background:
                  "var(--pigment-" +
                  { catalogo: "anil", portfolio: "ocre", programacao: "musgo" }[
                    k
                  ] +
                  ")",
              }}
            />
            <h2>{names[k]}</h2>
            <p>{descriptions[k]}</p>
            <button onClick={() => open(blank(k))}>
              <Plus size={16} />
              Começar em branco
            </button>
            <a
              href={"?demo=" + k}
              onClick={(e) => {
                e.preventDefault();
                demo(k);
              }}
            >
              Abrir exemplo <ArrowUpRight size={16} />
            </a>
          </section>
        ))}
      </div>
      <div className={css.libraryHead}>
        <h2>Biblioteca local</h2>
        <button onClick={importer}>Importar arquivo .cultiva.json</button>
      </div>
      {!rows.length ? (
        <p>
          Seus projetos aparecem aqui. Eles ficam guardados só neste navegador.
        </p>
      ) : (
        rows.map((r) => (
          <section key={r.id} className={css.row}>
            <div>
              <small>
                {names[r.kind]} ·{" "}
                {new Date(r.updatedAt).toLocaleString("pt-BR")}
              </small>
              <h3>{r.title || "Sem título"}</h3>
            </div>
            {["Abrir", "Duplicar", "Baixar", "Excluir"].map((action) => (
              <button
                key={action}
                onClick={async () => {
                  try {
                    if (action === "Excluir") {
                      if (
                        confirm(
                          "Excluir “" +
                            (r.title || "Sem título") +
                            "”? Esta ação não pode ser desfeita.",
                        )
                      ) {
                        await remove(r.id);
                        setRows(await list());
                        document
                          .querySelector<HTMLButtonElement>("main button")
                          ?.focus();
                      }
                      return;
                    }
                    const p = await load(r.id);
                    if (action === "Baixar") backup(p);
                    else
                      open(
                        action === "Duplicar" ? asCopy(p) : p,
                        action === "Abrir",
                      );
                  } catch (e) {
                    error((e as Error).message);
                  }
                }}
              >
                {action}
              </button>
            ))}
          </section>
        ))
      )}
    </main>
  );
}

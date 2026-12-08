import { Fragment } from "react";
import {
  day,
  names,
  safeUrl,
  publicProject,
  type Project,
  type Item,
} from "../domain/project";
export const demoLabel = "Exemplo · demonstração";
function Line({ value, cls }: { value?: string; cls: string }) {
  return value?.trim() ? <p className={cls}>{value}</p> : null;
}
function Facts({
  rows,
  cls,
}: {
  rows: [string, string | undefined][];
  cls: string;
}) {
  const filled = rows.filter(([, v]) => v?.trim());
  return filled.length ? (
    <dl className={cls}>
      {filled.map(([k, v], i) => (
        <Fragment key={i}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </Fragment>
      ))}
    </dl>
  ) : null;
}
export function Gallery({
  p: source,
  select,
  selected,
  urls,
  addImage,
}: {
  addImage?: (id: string) => void;
  urls?: Map<string, string>;
  p: Project;
  select?: (id: string) => void;
  selected?: string;
}) {
  const p = publicProject(source),
    m = p.meta,
    items = p.items,
    assets = new Map(p.assets.map((a) => [a.id, a]));
  function figure(id?: string, alt?: string, credit?: string, cover = false) {
    const a = id && assets.get(id);
    if (!a) return null;
    const img = (
      <img
        src={urls?.get(a.id) || a.dataUrl}
        width={a.width}
        height={a.height}
        alt={alt || ""}
      />
    );
    return (
      <figure
        className={
          cover
            ? "g-cover__media " +
              (m.coverFit !== "cover" ? "g-cover__media--whole" : "")
            : "g-figure"
        }
      >
        {cover ? img : <div className="g-figure__frame">{img}</div>}
        {credit?.trim() && (
          <figcaption className="g-figure__credit">{credit}</figcaption>
        )}
      </figure>
    );
  }
  function itemFigure(i: Item) {
    return i.assetId ? (
      figure(i.assetId, i.alt, i.credit)
    ) : addImage && p.kind !== "programacao" ? (
      <button
        type="button"
        className="g-figure--missing"
        data-ui
        onClick={(e) => {
          e.stopPropagation();
          addImage(i.id);
        }}
      >
        Sem imagem · adicionar
      </button>
    ) : null;
  }
  function target(i: Item) {
    return {
      id: i.id,
      ...(select
        ? {
            tabIndex: 0,
            "aria-label": "Editar " + i.title,
            "data-unit":
              {
                catalogo: "Obra",
                portfolio: "Trabalho",
                programacao: "Atividade",
              }[p.kind] +
              " · Nº " +
              String(items.indexOf(i) + 1).padStart(2, "0"),
            "data-selected": selected === i.id,
            onClick: () => select(i.id),
            onKeyDown: (e: React.KeyboardEvent) => {
              if (
                e.target === e.currentTarget &&
                ["Enter", " "].includes(e.key)
              ) {
                e.preventDefault();
                select(i.id);
              }
            },
          }
        : {}),
    };
  }
  function event(i: Item) {
    return (
      <li key={i.id} className="g-event" {...target(i)}>
        <p className="g-event__time">
          {i.startTime || "Horário a confirmar"}
          {i.startTime && i.endTime && (
            <span>
              até {i.endTime}
              {i.endTime < i.startTime ? " (dia seguinte)" : ""}
            </span>
          )}
        </p>
        <div className="g-event__body">
          <h3 className="g-event__title">{i.title}</h3>
          <Line
            value={[i.venue, i.category].filter(Boolean).join(" · ")}
            cls="g-event__where"
          />
          <Facts
            cls="g-event__facts"
            rows={[
              ["Entrada", i.admission],
              ["Classificação", i.ageRating],
              [
                "Acessibilidade",
                i.accessibility?.filter((s) => s.trim()).join(" · "),
              ],
            ]}
          />
          <Line cls="g-event__text" value={i.description} />
          {itemFigure(i)}
        </div>
      </li>
    );
  }
  const groups = new Map<string, Item[]>();
  for (const i of items) {
    const k = i.date || "";
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(i);
  }
  return (
    <article
      className={"g-doc g-doc--" + p.kind}
      data-pigment={p.theme.pigment}
      lang="pt-BR"
    >
      <header
        className={"g-cover " + (!m.coverAssetId ? "g-cover--typographic" : "")}
      >
        <div className="g-cover__kicker">
          <span className="g-meta g-meta--pigment">{names[p.kind]}</span>
          {p.isDemo && <span className="g-demo-flag">{demoLabel}</span>}
        </div>
        {figure(m.coverAssetId, m.coverAlt, m.coverCredit, true)}
        <h1 className="g-cover__title">{m.title}</h1>
        <Line value={m.subtitle} cls="g-cover__subtitle" />
        <div className="g-cover__byline">
          {[m.initiative, m.period].filter(Boolean).map((s, i) => (
            <span key={i} className="g-meta">
              {s}
            </span>
          ))}
        </div>
        <div className="g-fio" aria-hidden="true" />
      </header>
      {m.introduction?.trim() && (
        <section className="g-intro">
          <p>{m.introduction}</p>
        </section>
      )}
      {p.kind === "programacao" ? (
        <section className="g-days" aria-label="Programação">
          {Array.from(groups, ([date, entries]) => {
            const [weekday, label] = date
              ? day(date)
              : ["Sem data", "Data a confirmar"];
            return (
              <section
                key={date}
                className={"g-day " + (!date ? "g-day--tbc" : "")}
              >
                <div className="g-day-start">
                  <h2 className="g-day__label">
                    <span className="g-meta g-meta--pigment">{weekday}</span>
                    {label}
                  </h2>
                  <ul>{event(entries[0])}</ul>
                </div>
                {entries.length > 1 && <ul>{entries.slice(1).map(event)}</ul>}
              </section>
            );
          })}
        </section>
      ) : (
        <section className={p.kind === "catalogo" ? "g-works" : "g-projects"}>
          {p.kind === "portfolio" && items.length > 0 && (
            <h2 className="g-meta g-section-label">Trabalhos</h2>
          )}
          {items.map((i, n) => {
            const num = (
              <span className="g-num">Nº {String(n + 1).padStart(2, "0")}</span>
            );
            return p.kind === "catalogo" ? (
              <article key={i.id} className="g-work" {...target(i)}>
                {itemFigure(i)}
                <div className="g-work__head">
                  {num}
                  <h2 className="g-work__title">{i.title}</h2>
                  <Line value={i.author} cls="g-work__author" />
                </div>
                <Facts
                  cls="g-ficha"
                  rows={[
                    ["Ano", i.year],
                    ["Técnica", i.technique],
                    ["Dimensões", i.dimensions],
                    ["Categoria", i.category],
                  ]}
                />
                <Line cls="g-work__text" value={i.description} />
              </article>
            ) : (
              <article key={i.id} className="g-project" {...target(i)}>
                <div className="g-project-start">
                  <div className="g-project__head">
                    {num}
                    <h2 className="g-project__title">{i.title}</h2>
                  </div>
                  <Line cls="g-project__role" value={i.role} />
                  <Line
                    cls="g-project__where g-meta"
                    value={[i.period, i.venue].filter(Boolean).join(" · ")}
                  />
                  <Line cls="g-project__highlight" value={i.highlight} />
                </div>
                {itemFigure(i)}
                <Line cls="g-project__text" value={i.description} />
                {i.externalUrl && safeUrl(i.externalUrl) && (
                  <p>
                    <a
                      href={i.externalUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Ver o projeto
                    </a>
                  </p>
                )}
              </article>
            );
          })}
        </section>
      )}
      <div className="g-end">
        <footer className="g-closing">
          {m.contacts?.some((c) => c.value.trim()) && (
            <section>
              <h2 className="g-meta">Contato</h2>
              <Facts cls="" rows={m.contacts.map((c) => [c.label, c.value])} />
            </section>
          )}
          {m.credits?.trim() && (
            <section>
              <h2 className="g-meta">Créditos</h2>
              <p>{m.credits}</p>
            </section>
          )}
        </footer>
        <p className="g-colophon g-meta">Composto no CULTIVA Studio</p>
      </div>
    </article>
  );
}

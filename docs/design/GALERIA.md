# CULTIVA Studio · Estilo Galeria

**Composições editoriais definitivas da v1 · Claire · 08/12/2026**

Arquivos:

- `src/render/galeria/galeria.css`: a composição (tela, celular e A4).
- `design/galeria/reference/*.html`: **saída de referência**. É o DOM que o `render/` deve produzir para cada fixture. Abrir no navegador a partir do repositório (usa caminhos relativos).
- `design/galeria/fixtures/*.json`: entradas no contrato v1 (ARCHITECTURE.md). O campo `assets[].file` existe **só nas fixtures**. O carregador de demos converte o arquivo em Blob e descarta `file`.
- `design/galeria/preview/`: capturas em desktop (1280), celular (390) e o PDF A4 gerado pelo Chrome, para comparação visual.

As obras, pessoas e instituições das fixtures são **fictícias** e as imagens foram geradas para o projeto, sem direitos de terceiros. Toda demo exibe o selo “Exemplo · demonstração” conforme isDemo persistido. As demos públicas são as de Maya em demos/; estas fixtures são referência de render. As capturas e PDFs são registros visuais anteriores aos ajustes de alt/crédito/contatos. Não usar reproduções de Almeida Júnior sem registrar origem, crédito e condições do arquivo (DESIGN.md).

---

## Contrato de DOM

O render recebe o documento **público normalizado** (sem itens ocultos, campos vazios omitidos) e produz:

```html
<article class="g-doc g-doc--{kind}" data-pigment="{theme.pigment}" lang="pt-BR">
  <header class="g-cover [g-cover--typographic]">        <!-- --typographic quando não há coverAssetId -->
    <div class="g-cover__kicker">
      <span class="g-meta g-meta--pigment">{Catálogo|Portfólio|Programação}</span>
      <span class="g-demo-flag">Exemplo · demonstração</span>  <!-- só em demos -->
    </div>
    <figure class="g-cover__media [g-cover__media--whole]"><img alt="{meta.coverAlt}"><figcaption>{meta.coverCredit}</figcaption></figure>  <!-- --whole = contain (padrão), omitir se coverFit=cover -->
    <h1 class="g-cover__title">{meta.title}</h1>
    <p class="g-cover__subtitle">{meta.subtitle}</p>
    <div class="g-cover__byline"><span class="g-meta">{meta.initiative}</span><span class="g-meta">{meta.period}</span></div>
    <div class="g-fio" aria-hidden="true"></div>
  </header>
  <section class="g-intro" aria-label="Apresentação"><p>{meta.introduction}</p></section>
  {corpo da modalidade}
  <footer class="g-closing">…contatos (dl) · créditos (p)…</footer>
  <p class="g-colophon g-meta">Composto no CULTIVA Studio</p>
</article>
```

Imagem de item, comum às modalidades (omitir o `figure` inteiro se não houver asset):

```html
<figure class="g-figure">
  <div class="g-figure__frame"><img src width height alt="{item.alt}"></div>
  <figcaption class="g-figure__credit">{item.credit}</figcaption>
</figure>
```

Sempre emitir `width` e `height` reais da imagem (evita salto de layout e ajuda a paginação).

### Numeração
`Nº 01`, `Nº 02`… é a **posição entre os itens visíveis**, com dois dígitos, calculada no render (não em CSS) para que texto copiado, HTML e PDF mostrem o mesmo número.

### Catálogo
```html
<section class="g-works" aria-label="Obras">
  <article class="g-work" id="{item.id}">
    {figure}
    <div class="g-work__head"><span class="g-num">Nº 01</span><h2 class="g-work__title">…</h2><p class="g-work__author">…</p></div>
    <dl class="g-ficha"><dt>Ano</dt><dd>…</dd><dt>Técnica</dt>…<dt>Dimensões</dt>…<dt>Categoria</dt>…</dl>
    <p class="g-work__text">{description}</p>
  </article>
</section>
```
Ordem da ficha fixa: Ano, Técnica, Dimensões, Categoria. A imagem vem **antes** do título e nunca é recortada.

### Portfólio
```html
<section class="g-projects" aria-label="Trabalhos">
  <h2 class="g-meta g-meta--pigment g-section-label">Trabalhos</h2>
  <article class="g-project" id="…">
    <div class="g-project__head"><span class="g-num">Nº 01</span><h2 class="g-project__title">…</h2></div>
    <p class="g-project__role">{role}</p>
    <div class="g-project__where"><span class="g-meta">{period}</span><span class="g-meta">{venue}</span></div>
    <p class="g-project__highlight">{highlight}</p>
    {figure}
    <p class="g-project__text">{description}</p>
    <p><a href="{externalUrl}">Ver o projeto</a></p>
  </article>
</section>
```
O título da capa sai em itálico: é um nome de pessoa ou coletivo.

### Programação
```html
<section class="g-days" aria-label="Programação">
  <section class="g-day">
    <h2 class="g-day__label"><span class="g-meta g-meta--pigment">Quinta-feira</span>10 de dezembro</h2>
    <ul>
      <li class="g-event" id="…">
        <p class="g-event__time">14:00<span>até 16:00</span></p>
        <div class="g-event__body">
          <h3 class="g-event__title">…</h3>
          <p class="g-event__where">{venue} · {category}</p>
          <dl class="g-event__facts"><dt>Entrada</dt><dd>…</dd><dt>Classif.</dt><dd>…</dd><dt>Acessib.</dt><dd>Libras · …</dd></dl>
          <p class="g-event__text">…</p>
          {figure opcional com imagem, alt e crédito}
        </div>
      </li>
    </ul>
  </section>
  <section class="g-day g-day--tbc"> … <span class="g-meta g-meta--pigment">Sem data</span>Data a confirmar … </section>
</section>
```
- Agrupar por `date`; dentro do dia, ordenar por `startTime` e, nos empates, pela ordem manual. Atividade sem horário vem depois das que têm horário e mostra “Horário / a confirmar”.
- Grupo “Data a confirmar” sempre por último, em ordem manual. Se houver fim anterior ao início, indicar “dia seguinte”.
- Dia da semana e data por extenso em pt-BR, calculados a partir de `AAAA-MM-DD` **sem fuso** (não usar `new Date("2026-12-10")`, que vira o dia anterior em UTC−3).
- `admission`, `ageRating` e `accessibility` só aparecem se informados. Ausência nunca vira “gratuito” nem “acessível”.

---

## Regras da composição

1. **Pigmento** só por `data-pigment`. Ele colore: rótulo da modalidade, `Nº`, horários, fio, filete do dia, links. Todo o resto é Tinta e Grafite.
2. **Nada de altura fixa** em bloco com texto. Títulos usam `text-wrap: balance`.
3. **Itálico** só em: título da capa do portfólio e `highlight`.
4. **Celular** (< 480 px): na programação, horário passa para cima do título. O resto já é uma coluna.
5. **Sem fundo obrigatório:** Prova e Mesa somem na impressão e nada perde contraste.

## Impressão (PDF)

Definida em `galeria.css` (`@page` A4, margens 18/16/20 mm). O que o editor precisa garantir:

- Imprimir **só** o `.g-doc`. Toda interface leva `data-ui` (ou `.no-print`) e some no `@media print`.
- Catálogo e portfólio: a capa ocupa a primeira página. Programação: sem página de capa isolada (material de consulta rápida, cabe em 1–2 folhas).
- `figure` não quebra; cabeçalho de obra, projeto ou dia não fica órfão no pé da página.
- Links externos imprimem o endereço entre parênteses.
- **Sem numeração de página** na v1: não há como garantir que corresponda à paginação real em todos os navegadores.

Verificado no Chrome (headless) com as três fixtures: catálogo em 5 páginas, portfólio em 4, programação em 2, sem cortes. Falta conferir Edge, Firefox e celular (docs/qa/TESTES_E_CRITERIOS_ACEITACAO.md). O PDF de portfólio de referência divide um trabalho e deixa página final quase vazia; otimizar quebra durante implementação.

## Exportação HTML

- Um arquivo único: `<style>` com o subconjunto de `tokens.css` usado (as variáveis `--raw-*`, `--pigment-*`, `--font-*`) + `galeria.css` inteiro.
- Fontes: embutir como `data:` URI os woff2 do subconjunto **latin** (cobre o português): Fraunces full normal (121 KB), Geist (29 KB), Geist Mono (23 KB) e, só no portfólio, Fraunces full itálico (150 KB). São cerca de 230 KB em base64, ou 430 KB com o itálico. Manter as pilhas de fallback nos `font-family`.
- Imagens como `data:` URI (as mesmas versões já comprimidas pelo `storage/`).
- Sem `<script>`. `<meta name="viewport">` e `<title>` = `meta.title`.

## Texto copiado

Mesma ordem e mesmos valores da folha, sem marcação:

```
OFICINA DE GRAVURA
Ateliê de Exemplo

Quinta-feira, 10 de dezembro
14:00–16:00 · Introdução à gravura
Sala de criação · Oficina
Entrada: Gratuita, com inscrição prévia
Acessibilidade: Intérprete de Libras, Acesso sem degraus

Data a confirmar
Encontro de encerramento · A definir

Contato: Inscrições (00) 00000-0000
```
Catálogo e portfólio seguem o mesmo padrão: `Nº 01 · Título`, autoria ou participação, e a ficha em linhas `Rótulo: valor`. Não incluir a descrição da imagem (alt) nem o colofão. Quando isDemo=true, o texto também começa com “Exemplo · demonstração”. Incluir créditos de imagem quando informados.

## Revisão visual (checklist da Claire)

- [ ] Uma capa e uma página interna por modalidade, em celular (390 px) e PDF.
- [ ] Título de 3 linhas na capa; título de obra com 80 caracteres; data e local extensos.
- [ ] Obra sem foto; capa sem imagem (vira tipográfica).
- [ ] Foco visível ao navegar por Tab na prova e no inspetor.
- [ ] Pigmento Tinta: tudo continua legível e o fio não some.
- [ ] Impressão com “gráficos de fundo” ligado e desligado.

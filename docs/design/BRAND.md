# CULTIVA Studio · Marca

**Prelo & Sulco · direção de arte: Claire · v1 · 08/12/2026**

Conceito: *cultura* vem de *colere* (cultivar); *verso* vem de *versus* (a volta do arado no fim do sulco). O produto se comporta como uma pequena gráfica editorial para quem faz cultura: papel, tinta e pigmentos.

## Símbolo

Dois sulcos formam um C ao redor de uma semente em Urucum. Os terminais da direita são **desalinhados de propósito** (82 e 70 na grade de 96): não alinhar, não espelhar.

| Arquivo (`src/assets/brand/`) | Quando usar |
|---|---|
| `symbol.svg` | 64 px ou mais. Traço 8/96. |
| `symbol-medium.svg` | 24–63 px (barra do app, cartões). Traço 10/96, semente maior. |
| `symbol-reduced.svg` | Abaixo de 24 px. Só o sulco externo e uma semente grande. |
| `*-inverse.svg` | Sobre Tinta ou fotos escuras. A semente vira `#D9603F` (Urucum claro). |
| `*-on-urucum.svg` | Sobre Urucum. Traço Papel, semente Tinta. |
| `*-mono.svg` | Uma cor só, via `currentColor`. Para ícones inline em React. |

Área de proteção: ¼ da altura do símbolo em todos os lados. Tamanho mínimo: 16 px (reduzido).

**Não fazer:** girar, contornar, aplicar sombra ou gradiente, trocar a cor da semente por pigmento de modalidade, colocar o símbolo sobre Mesa com semente Urucum menor que 24 px.

## Assinatura (lockups)

| Arquivo | Uso |
|---|---|
| `lockup.svg` / `lockup-inverse.svg` / `lockup-mono.svg` | Símbolo + “cultiva” + “STUDIO”. Tela de entrada, materiais de divulgação. |
| `lockup-compact*.svg` | Símbolo + “cultiva” numa linha. Barra do app (altura 28 px). |
| `wordmark.svg` | “cultiva” sozinho, `currentColor`. |

Os textos estão **convertidos em curvas** (Fraunces 560, SOFT 100, opsz 144, tracking −0,035 em; Geist Mono 400, tracking 0,52 em). Não depende de fonte instalada. O nome do produto por extenso, em texto corrido, é **CULTIVA Studio**.

## Ícones de aplicativo e compartilhamento (`public/`)

| Arquivo | Conteúdo |
|---|---|
| `favicon.svg` | Símbolo reduzido. Troca para Papel em `prefers-color-scheme: dark`. |
| `favicon.ico` | 16/32/48 sobre Papel, para navegadores antigos. |
| `apple-touch-icon.png` | 180 px, Papel. |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Manifesto PWA. A versão maskable respeita a zona segura. |
| `og-image.png` | 1200 × 630. Prévia no WhatsApp e redes sociais. |
| `site.webmanifest` | Nome, cores e ícones. |

## Cor

Valores, aliases e razões de contraste: `src/styles/tokens.css` e `design/tokens.json`. Regras que mais importam:

- **Urucum** é só marca e ação principal. Texto Urucum somente sobre Papel ou Prova (nunca sobre Mesa: 4,21:1). Botão Urucum leva texto branco (5,52:1).
- **Fio** (`#D6CCBA`) é decorativo (1,38:1). Borda que identifica um controle usa **Contorno** (`#7D766B`, 3,88:1).
- **Pigmentos** (Anil, Ocre, Musgo, Tinta) vivem dentro da folha. A interface do editor não muda de cor por modalidade, exceto o ponto do seletor de modalidade.
- Estado selecionado nunca depende só da cor: fundo Mesa **e** peso 600 **e** ícone ou `aria-current`/`aria-pressed`.

## Tipografia

| Família | Pacote | Papel |
|---|---|---|
| Fraunces Variable | `@fontsource-variable/fraunces` (`full.css` + `full-italic.css`) | Capa, títulos, nomes de obras |
| Geist Variable | `@fontsource-variable/geist` | Interface e texto corrido |
| Geist Mono Variable | `@fontsource-variable/geist-mono` | Datas, horários, “Nº”, rótulos de metadado |

As três estão sob SIL Open Font License 1.1, e as licenças vêm nos pacotes. Fraunces usa `font-variation-settings: "SOFT" 100, "WONK" 0` em display e `"SOFT" 50` em títulos, com `font-optical-sizing: auto`. Pilhas de fallback em `tokens.css`. A exportação HTML embute o subconjunto `latin` (ver GALERIA.md).

## Voz

Português brasileiro, direto, sem jargão técnico. Verbos no infinitivo nos botões (“Exportar”, “Adicionar obra”). O vocabulário de gráfica aparece só em três lugares: **Prova** (pré-visualização), **Acabamento** (estilo e pigmento) e **Fio**. Nunca dizer que algo foi salvo antes da confirmação real.

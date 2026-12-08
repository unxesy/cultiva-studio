# CULTIVA Studio · Orientações de implementação para o Claude Code

**Direção de arte: Claire · 08/12/2026**

Leia antes de escrever interface ou render. Fontes oficiais, nesta ordem: `PRODUCT.md` (escopo), `ARCHITECTURE.md` (contrato e módulos), `DESIGN.md` (direção) e, deste pacote, `docs/design/BRAND.md`, `COMPONENTS.md` e `GALERIA.md`. Em conflito, vale a documentação do Conclave, e a divergência deve ser registrada para a Claire.

## 1. O que já está pronto (não recriar)

| Caminho | Conteúdo | Dono |
|---|---|---|
| `src/styles/tokens.css` | Todas as cores, fontes, espaços, raios, movimento | Claire |
| `src/styles/base.css` | Reset, foco global, `.visually-hidden`, `.meta-label`, `.fio` | Claire |
| `src/render/galeria/galeria.css` | Composição das três modalidades, tela e A4 | Claire |
| `src/assets/brand/*.svg` | Símbolo, lockups, wordmark (texto em curvas) | Claire |
| `public/*` | Favicons, ícones PWA, `og-image.png`, `site.webmanifest` | Claire |
| `design/tokens.json` | Tokens em JSON (para testes e documentação) | Claire |
| `design/galeria/fixtures/*.json` | Três documentos v1 de exemplo + imagens | Claire · referência visual, não demos públicas |
| `design/galeria/reference/*.html` | DOM esperado do render para cada fixture | Claire |

Preservar a direção artística; correções necessárias devem ser registradas e encaminhadas à Claire na revisão visual.

## 2. Instalação

```bash
npm i @fontsource-variable/fraunces @fontsource-variable/geist @fontsource-variable/geist-mono lucide-react
```

`src/main.tsx`, antes de qualquer outro CSS:

```ts
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import './styles/tokens.css';
import './styles/base.css';
```

`index.html` (`<head>`), com caminhos relativos ao `base` do Vite para funcionar em subdiretório do GitHub Pages:

```html
<html lang="pt-BR">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#F3EEE4">
<title>CULTIVA Studio</title>
<meta name="description" content="Catálogos, portfólios e programações culturais. Gratuito, sem cadastro, direto no navegador.">
<link rel="icon" href="%BASE_URL%favicon.ico" sizes="48x48">
<link rel="icon" href="%BASE_URL%favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="%BASE_URL%apple-touch-icon.png">
<link rel="manifest" href="%BASE_URL%site.webmanifest">
<meta property="og:title" content="CULTIVA Studio">
<meta property="og:description" content="Catálogos, portfólios e programações culturais. Gratuito, sem cadastro.">
<meta property="og:image" content="{URL ABSOLUTA PUBLICADA}/og-image.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
```

`og:image` precisa de URL **absoluta** para o WhatsApp mostrar a prévia: preencher com o endereço final do Pages.

## 3. Regras de implementação

1. **Somente tokens.** Nenhum hex, `px` de cor ou nome de fonte nos CSS Modules. Use `var(--c-*)`, `var(--sp-*)`, `var(--font-*)`. Valores brutos (`--raw-*`) só em `galeria.css`.
2. **Uma composição só.** `render/` gera o DOM de `GALERIA.md` usando as classes `g-*` de `galeria.css`, sem CSS Modules. A prova do editor e o HTML exportado usam o **mesmo** componente de render. O editor adiciona a camada de seleção sem alterar a saída pública. Usar isDemo e coverAlt/coverCredit/coverFit, conforme ARCHITECTURE.md; imagens opcionais da programação seguem a mesma figura comum.
3. **`render/` não lê o estado do editor** (ARCHITECTURE.md). Recebe o documento público normalizado + mapa `assetId → URL`. Para a prova: `URL.createObjectURL(blob)`, revogada ao desmontar. Para exportação: `data:` URI.
4. **Numeração, agrupamento por dia e datas por extenso** são funções puras em `domain/` (ou `render/lib`), testadas com Vitest, e usadas tanto pelo render quanto pela cópia de texto.
5. **Interface que não deve imprimir** recebe `data-ui`. Teste: `@media print` não pode mostrar nada além do `.g-doc`.
6. **Ícones:** `lucide-react`, `size={18}`, `strokeWidth={1.75}`, `aria-hidden` quando há texto ao lado. Símbolo da marca inline: importar `symbol-mono.svg` com `?react` (vite-plugin-svgr) **ou** como `<img>`. Não redesenhar o símbolo em JSX.
7. **Nada de comandos indisponíveis na v1.** Sem seletor de estilo, sem story, sem planilha.
8. **Estados reais.** “Salvo neste navegador” só depois da confirmação do `storage/`. Cópia de texto com fallback manual.
9. **Acessibilidade mínima:** rótulos visíveis, foco global intacto, alvos de 44 px, `aria-live` no estado de gravação, foco devolvido após exclusão, alt obrigatório para imagem informativa.

## 4. Ordem sugerida (alinhada ao plano de integração)

1. Tokens, base e fontes no app vazio. Conferir o `favicon` e o título.
2. `render/` da **programação** a partir de `demos/demo-programacao.cultiva.json` (versão pública de Maya). Comparar também o render da fixture da Claire com `design/galeria/reference/programacao.html` lado a lado (desktop, 390 px, impressão).
3. Editor mínimo sobre essa demo: estrutura → inspetor → prova com seleção → `SaveStatus`. Celular com abas.
4. Exportações: imprimir, HTML autônomo, texto e `.cultiva.json`.
5. Catálogo e portfólio sobre o mesmo motor (corpos próprios, capa e fechamento comuns).
6. Tela de entrada, biblioteca e demos por `?demo=catalogo|portfolio|programacao`.

## 5. Testes que a direção de arte pede

- **Playwright, visual:** para cada fixture, capturar a prova em 1280 e 390 px e comparar com `design/galeria/preview/*` (tolerância generosa: fontes e antialiasing variam). Gerar PDF (`page.pdf({ preferCSSPageSize: true })`) e verificar contagem de páginas próxima da referência (5 / 4 / 2).
- **Vitest, domínio:** agrupamento por dia com data sem fuso; atividade sem data em “Data a confirmar”; empate de horário preserva a ordem manual; item oculto não numera; `Nº` com dois dígitos.
- **Acessibilidade:** `@axe-core/playwright` no editor e na página exportada, sem violações sérias.
- **Exportação HTML:** abrir o arquivo com `context.setOffline(true)` e verificar fontes carregadas (verificar fontes efetivamente embutidas e `document.fonts.check('16px "Fraunces Variable"')`).

## 6. Exemplo de módulo de interface

```css
/* src/editor/components/Button.module.css */
.button {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-height: var(--control-h);
  padding: 0 18px;
  border-radius: var(--radius-md);
  border: var(--border-control) solid transparent;
  font: 500 var(--fs-ui-md) / 1 var(--font-ui);
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);
}
.primary { background: var(--c-action); color: var(--c-on-action); }
.primary:hover { background: var(--c-action-hover); }
.primary:active { background: var(--c-action-active); }
.secondary { background: transparent; color: var(--c-text); border-color: var(--c-border-control); }
.secondary:hover, .ghost:hover { background: var(--c-selected-bg); }
.ghost { background: transparent; color: var(--c-text); }
.danger { background: var(--c-danger); color: var(--c-on-action); }
```

## 7. O que levar para a Claire

Qualquer necessidade visual não coberta aqui, como um estado novo, um texto de interface ou um campo novo no contrato que apareça na folha. Se o ponto for indispensável ao funcionamento, use os tokens e contratos consolidados e documente a decisão para revisão posterior.

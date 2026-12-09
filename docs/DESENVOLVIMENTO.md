# CULTIVA Studio · Desenvolvimento

Guia para rodar, verificar e publicar o Studio. O contrato de dados está em [ARCHITECTURE.md](../ARCHITECTURE.md), e as instruções para agentes de engenharia em [AGENTS.md](../AGENTS.md).

## Rodar a aplicação

Com Node.js 24 e npm, na raiz do repositório:

```powershell
npm ci
npm run dev
```

Abra o endereço local que o Vite exibir. O percurso de programação começa em `/?demo=programacao`; os outros valores aceitos são `catalogo` e `portfolio`. Cada abertura de demo cria uma cópia. Ao recarregar com `?projeto=`, a edição continua de onde parou. Para levar o trabalho a outro dispositivo, baixe o projeto em **Exportar** e importe o arquivo na biblioteca do outro aparelho.

Para servir o build estático localmente:

```powershell
npm run build
npm run preview
```

A pasta `dist/` contém a distribuição com caminhos relativos, que funciona na raiz de um domínio ou num subdiretório. Sirva a aplicação por HTTP local ou HTTPS. A página HTML baixada no editor abre diretamente como arquivo. O navegador guarda a biblioteca por origem, e a porta faz parte da origem. O backup é o meio de transferência entre origens.

## Verificar a implementação

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Os percursos de navegador usam o Chrome e o Edge instalados. Para os PDFs do Firefox, aponte para um executável local com `FIREFOX_PATH` ou instale a cópia de teste do projeto:

```powershell
npx @puppeteer/browsers install firefox@stable --path .browsers
```

O teste de impressão do Firefox usa WebDriver BiDi. A suíte grava PDFs e capturas novos em `test-results/evidencias/`. Num ambiente com `pypdf`, revise esses PDFs com `python tests/auditar_pdf.py`.

### Portas

Por padrão, o Vite usa a porta 5173 em loopback. Em ambientes paralelos, defina `CULTIVA_PORT` no arquivo local `.env.local` de cada checkout. O Playwright serve o build numa porta própria, igual à porta da aplicação mais 10000, e falha se ela estiver ocupada. Os testes auxiliares de hospedagem recebem portas livres do sistema.

## Integração contínua e publicação

| Workflow | Quando roda | O que faz |
| --- | --- | --- |
| [`ci.yml`](../.github/workflows/ci.yml) | Envio para a `main`, pull request e execução manual | `npm ci`, TypeScript, ESLint, testes de domínio e build no Ubuntu. Em seguida, percursos Playwright no Chrome e no Edge e PDFs do Firefox no Windows. |
| [`pages.yml`](../.github/workflows/pages.yml) | Envio para a `main` e execução manual | Build de produção publicado no GitHub Pages pelo próprio GitHub Actions |
| [`release.yml`](../.github/workflows/release.yml) | Publicação de uma release | Build da tag publicada, compactado em ZIP com licenças e avisos e anexado à release |

Todos os workflows começam com permissão somente de leitura. Só a publicação no Pages e o anexo da release pedem permissões adicionais, e cada uma fica restrita ao seu job.

## Estrutura

| Caminho | Uso |
|---|---|
| `src/domain/` | Tipos, normalização, ordem pública e validação |
| `src/storage/` | Biblioteca local em IndexedDB (Dexie) e gravação serializada |
| `src/editor/` | Entrada, estrutura, prova, inspetor e diálogos |
| `src/render/` | Folha pública normalizada (estilo Galeria) |
| `src/export/` | PDF, HTML autônomo, texto e backup |
| `src/styles/`, `src/render/galeria/`, `src/assets/brand/`, `public/` | CSS, marca e assets originais de Claire |
| `demos/` | Três exemplos públicos de Maya, portáteis e fictícios |
| `design/` | Pranchas de conceito, tokens e referências de saída por modalidade |
| `docs/design/` | Especificações de design e integração |
| `docs/qa/` | Critérios de aceitação, consolidações e evidências das auditorias |
| `docs/apresentacao/` | Imagens do README e os roteiros que as geram |
| `testes/fixtures/` | Casos de teste, inclusive backups que devem ser rejeitados |
| `tests/` | Testes de domínio, percursos Playwright e auditor de PDF |

Material de referência e fixtures inválidas não vão para a aplicação pública. As fontes locais acompanham a aplicação, e as licenças delas ficam em `public/licenses/`.

## Imagens da apresentação

As imagens de `docs/apresentacao/` são composições feitas sobre capturas reais da aplicação. Para regenerá-las depois de uma mudança visual, sirva o build com `npm run preview` e rode:

```powershell
node docs/apresentacao/fonte/capturar.mjs <pasta-temporaria>
python docs/apresentacao/fonte/recortar.py <pasta-temporaria>
node docs/apresentacao/fonte/compor.mjs <pasta-temporaria>
```

A captura das páginas de PDF usa o visualizador do Chrome numa janela posicionada fora da tela. O recorte requer Pillow.

## Avisos de terceiros

`THIRD-PARTY-NOTICES.md` lista as dependências incluídas no build, com as respectivas licenças. Regere o arquivo depois de alterar dependências:

```powershell
node scripts/avisos-terceiros.mjs
```

## Leitura de largada

1. [AGENTS.md](../AGENTS.md): instruções de implementação.
2. [PRODUCT.md](../PRODUCT.md): escopo e experiência.
3. [ARCHITECTURE.md](../ARCHITECTURE.md): contrato de dados, stack e decisões.
4. [DESIGN.md](../DESIGN.md): identidade e referências.
5. [Critérios de aceitação](qa/TESTES_E_CRITERIOS_ACEITACAO.md): cenários e portões de qualidade.

# CULTIVA Studio

Estúdio editorial gratuito para catálogos, portfólios e programações culturais. Identidade **Prelo & Sulco**, criada por Claire.

**Estado em 08/12/2026.** A v1 está implementada para revisão local. A aplicação roda inteiramente no navegador. Veja a [consolidação da RC.2](docs/qa/CONSOLIDACAO-RC2.md) para as correções e os testes atuais e o [relatório de QA da implementação inicial](docs/qa/RESULTADOS.md) para a referência anterior.

## Rodar a aplicação

Na pasta `studio/`, com Node.js 24 e npm:

```powershell
npm ci
npm run dev
```

Abra o endereço local exibido pelo Vite. O percurso de programação começa em `/?demo=programacao`. Cada abertura explícita cria uma cópia. Recarregar o endereço com `?projeto=` retoma a edição. Para levar o trabalho a outro dispositivo, baixe o projeto no menu **Exportar** e importe o arquivo na biblioteca do outro aparelho.

Para servir o build estático localmente:

```powershell
npm run build
npm run preview
```

A pasta `dist/` contém a distribuição com caminhos relativos. Sirva a aplicação por HTTP local ou HTTPS. A página HTML baixada no editor abre diretamente como arquivo. O navegador guarda a biblioteca por origem, incluindo a porta. Backup é o meio de transferência entre origens.

## Verificar a implementação

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

O percurso de navegador usa Chrome e Edge instalados. Para os PDFs do Firefox, indique um executável local com `FIREFOX_PATH` ou instale a cópia de teste no Windows com `npx @puppeteer/browsers install firefox@stable --path .browsers`. A suíte grava novos PDFs e capturas em `test-results/evidencias/`. As evidências da implementação inicial estão em `docs/qa/evidencias/`. O teste de impressão do Firefox usa WebDriver BiDi. Em ambiente com `pypdf`, revise os novos PDFs com `python tests/auditar_pdf.py`.

O Vite usa a porta 5173 em loopback por padrão. Em ambientes paralelos, defina `CULTIVA_PORT` no arquivo local `.env.local` de cada checkout. O Playwright serve o build em uma porta própria, igual à porta da aplicação mais 10000, e falha se ela estiver ocupada. Os testes auxiliares de hospedagem recebem portas livres do sistema.

## Leitura de largada

1. [AGENTS.md](AGENTS.md): instruções de implementação.
2. [PRODUCT.md](PRODUCT.md): escopo e experiência.
3. [ARCHITECTURE.md](ARCHITECTURE.md): contrato de dados, stack e decisões.
4. [DESIGN.md](DESIGN.md): identidade e referências.
5. [Critérios de aceitação](docs/qa/TESTES_E_CRITERIOS_ACEITACAO.md): cenários e portões de qualidade.

## Material incluído

| Caminho | Uso |
|---|---|
| `demos/` | Três exemplos públicos de Maya, portáteis e fictícios. |
| `src/styles/`, `src/render/galeria/`, `src/assets/brand/`, `public/` | CSS, marca e assets originais de Claire, a reutilizar na implementação. |
| `design/` | Pranchas de conceito, tokens e referências de saída por modalidade. |
| `docs/design/` | Especificações de design e integração. |
| `testes/fixtures/` | Casos de teste, inclusive backups que devem ser rejeitados. |

Não copiar material de referência ou fixtures inválidas para a aplicação pública. As fontes locais acompanham a aplicação e suas licenças estão em `public/licenses/`.

## Primeira entrega

Programação: abrir demo, editar título e horário, selecionar item, salvar localmente, recarregar, exportar PDF/HTML/texto/JSON e reimportar. Depois completar catálogo, portfólio, biblioteca e QA de acordo com os documentos. Preparar build estático sem publicar sem autorização de Arthur.

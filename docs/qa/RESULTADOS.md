# Revisão local do CULTIVA Studio v1

**08/12/2026 · Build estático preparado para revisão independente.** O percurso principal parte da demo pública da Maya, cria uma cópia, edita o título e o horário, confirma a gravação e reabre o mesmo projeto. As três modalidades compartilham persistência, biblioteca, tratamento de imagens e saídas. A identidade, as folhas de referência e as demos originais continuam nas pastas do pacote.

## Ambiente e reprodução

Windows, Node.js 24.14.0, npm 11.9.0, Chrome 159.0.8154.58, Edge 158.0.4370.61 e Firefox 162.0. Os testes utilizaram perfis temporários locais. Os de percurso e captura rodaram no Chrome e no Edge. O Firefox participou da impressão via WebDriver BiDi. A suíte inicia um servidor de prévia local e serve o conteúdo de `dist/`. O [README](../../README.md) descreve instalação, inicialização e seleção do Firefox.

| Comando | Verificação |
| --- | --- |
| `npm run typecheck` | TypeScript sem erros. |
| `npm run lint` | ESLint sem erros ou avisos no código da aplicação e dos testes JS/TS. |
| `npm test` | 12 testes Vitest aprovados. Abrangem demos, rejeições das quatro fixtures inválidas, calendário, horários, ordenação, integridade das imagens, HTML e texto. |
| `npm run build` | TypeScript e build Vite concluídos. Arquivos estáticos em `dist/`, com demos separadas, licenças e fontes locais. |
| `npm run test:e2e -- --workers=3 --reporter=list` | 30 aprovados em 41,1 s, zero falhas. Três repetições no Edge foram puladas por configuração: hospedagem em subdiretório, fixtures visuais de Claire e lote sintético. Os três casos passaram no Chrome. |
| `python tests/auditar_pdf.py` | 12 PDFs A4, 57 páginas, zero falhas nas verificações de texto e dimensões. Resultado por arquivo em [verificacao-pdf.json](evidencias/verificacao-pdf.json). |

## Evidências por percurso

| Critérios | Execução local |
| --- | --- |
| CT-01 a CT-04 | Deep links das três modalidades, link desconhecido, novas cópias, biblioteca, duplicação, cancelamento e confirmação da exclusão de projeto. O teste de hospedagem cobre servidor de desenvolvimento e recarga do build sob `/cultiva/`. |
| CT-05 a CT-08 | Seleção na prova, edição de campos, duplicação, reordenação, ocultação, exclusão e recarga. A falha de quota deixou o rascunho e o backup acessíveis. Duas abas editaram a mesma versão e a gravação defasada foi recusada. |
| CT-09 a CT-12 | A fixture da agenda confirmou desempates, itens sem hora, grupo sem data e exclusão dos ocultos. Um fim anterior ao início saiu como “dia seguinte”. Houve verificação de URLs, campos não informados e imagens nas folhas. |
| CT-13 e CT-14 | Dez cópias de uma imagem JPEG sintética de 2200 × 1800 px e um arquivo inválido passaram pelo controle de upload da aplicação. O arquivo recusado foi identificado. As dez imagens válidas reabriram após recarga, com maior lado de 1600 px. [Medições em bytes](evidencias/lote-sintetico.json). |
| CT-15 a CT-17 | Backup com imagens e itens ocultos importado em perfil limpo. As fixtures inválidas, dimensões falsas, MIME divergente, payload inválido e falha na transação de importação preservaram o projeto aberto. A fixture tipográfica incluiu marcação literal e texto extenso. |
| CT-18 | PDFs das três demos e da fixture de estresse nos três navegadores, com fundos de impressão desligados. Conferência A4, extração de texto por página, títulos dos itens, selo, colofão e ausência de itens ocultos e comandos. As quebras de página variam entre navegadores. |
| CT-19 | HTML aberto como arquivo em outro perfil sem rede na mesma máquina. Imagens decodificadas, ausência de scripts e de requisições HTTP na folha. Cópia para a área de transferência e seleção manual em caso de indisponibilidade. |
| CT-20 | Edição e visualização em viewport de 360 × 800, teste de largura em 320 e 390 px, seleção preservada e operações de item nos três tipos. As três fixtures visuais de Claire foram adaptadas somente no teste e passaram pelo importador real. |

A galeria de evidências reúne [capturas e PDFs](evidencias/), incluindo a [folha de programação no Chrome](evidencias/programacao-chrome.pdf), o [catálogo no Edge](evidencias/catalogo-msedge.pdf) e o [portfólio no Firefox](evidencias/portfolio-firefox.pdf). Os arquivos com prefixo `claire-` são capturas do render da implementação usando as entradas de referência. A revisão de autoria segue pendente.

## Decisões e correções

- A raiz da aplicação é `studio/`, conforme o guia do pacote. A distribuição contém as três demos de Maya. Materiais de coordenação, fixtures e documentos de QA ficam fora do build.
- Prova e exportações usam o componente Galeria e a mesma ordem pública. A prova usa URLs Blob revogadas. O HTML incorpora imagens, fontes e licenças. O backup conserva itens ocultos e o selo de demo.
- O teste de agenda identificou uma dependência indevida da ordenação linguística de um marcador. O comparador passou a tratar explicitamente a ausência de data ou hora.
- A revisão de impressão levou ao agrupamento do colofão com os créditos, dos rótulos de dia com a primeira atividade e dos títulos de trabalho com a participação. Textos extensos continuam podendo atravessar páginas.
- O inspetor reúne as operações do item selecionado. O celular mantém Exportar ao alcance na barra superior. A exclusão usa a confirmação nativa do navegador. Essas escolhas de interface estão disponíveis para avaliação com teclado e aparelho real.
- O teste em subdiretório bloqueia tráfego externo durante a inspeção e confere caminhos da origem local. No Windows de teste, software de proteção do sistema injetava requisições próprias nas páginas HTTP.

## Pendências de aceite

O piloto aguarda revisão visual de Claire, percurso em celular físico e autorização de publicação de Arthur. O teste da URL pública HTTPS fora da rede local depende da publicação autorizada. Para o fechamento técnico, faltam o ensaio com dez fotos **reais** de celular de 3–6 MB, a leitura de um HTML offline em **segundo aparelho físico** e a revisão manual de toque, teclado, foco, contraste, impressão pelo diálogo do usuário e WebView. As capturas e os testes automatizados permitem conferir o comportamento local antes dessas etapas.


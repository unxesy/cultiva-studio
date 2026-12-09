# CULTIVA Studio · Fechamento da RC.3

Base dos pareceres de Claire e Maya: `v1.0.0-rc.2`, commit `5d35b9f037b00a69008dfb4fc105e6dfb1ea4d83`. A rodada local cobre os três pontos autorizados. Os arquivos desta rodada estão em [evidencias-rc3](evidencias-rc3/).

| Achado | Correção e evidência |
| --- | --- |
| Claire N-01 | A composição impressa agrupa título, horário, local e quadro de condições. As preferências de quebra mantêm atividades curtas juntas e permitem fragmentar conteúdo maior que a página. O auditor delimita o trecho da atividade entre seu título e o próximo título da mesma página, exige horário, local e condições associados e procura a descrição inteira da demo nesse trecho. Em leitura dos PDFs da RC.2, ele reproduziu a separação do quadro e da descrição do Sarau no Chrome e no Edge e a quebra da descrição no Firefox. |
| Claire N-02 | O HTML mantém o `@` inicial junto do perfil. O teste unitário verifica os pontos de quebra de e-mail e URL e a integridade do texto copiado. A verificação offline abrangeu programação, catálogo e portfólio em 320, 360 e 390 px, sem rolagem horizontal. |
| Claire M-03 | A capa de programação ficou mais compacta em telas estreitas, com a imagem visível. O Playwright exige que o primeiro rótulo de dia e o horário da primeira atividade estejam inteiramente no viewport de 360 × 800. As capturas das três larguras estão nas evidências. |

## Resultados

| Comando | Resultado |
| --- | --- |
| `npm.cmd run typecheck` e `npm.cmd run lint` | Concluídos sem erros. |
| `npm.cmd test` | 16 aprovados. |
| `npm.cmd run build` | Build de produção concluído. |
| `npm.cmd run test:e2e -- --workers=3 --reporter=list` | 44 aprovados, zero falhas e três repetições previstas puladas no Edge. |
| `python tests/auditar_pdf.py` | 12 PDFs, 48 páginas, nenhuma falha de auditoria. [Resultado por atividade](evidencias-rc3/verificacao-pdf.json) |

A inspeção das páginas rasterizadas confirmou a demo em duas páginas nos três navegadores, sem o quadro do Sarau ou a linha de descrição soltos. O rótulo de 13 de dezembro abre a segunda página junto com a atividade correspondente. A fixture de estresse permaneceu em quatro páginas. Uma agenda suplementar, exportada no Chrome com uma descrição extensa, ocupou cinco páginas, com os marcadores de início e fim presentes. [Chrome](evidencias-rc3/paginas-chrome.jpg) · [Edge](evidencias-rc3/paginas-msedge.jpg) · [Firefox](evidencias-rc3/paginas-firefox.jpg) · [Agenda longa](evidencias-rc3/extra/agenda-longa.pdf)

No Chrome a 360 × 800, o primeiro rótulo de dia termina em 725 px e o horário em 764 px. O critério de visibilidade integral foi verificado nessa dimensão. Em 320 px, a agenda exige rolagem vertical. [320 px](evidencias-rc3/programacao-320.png) · [360 px](evidencias-rc3/programacao-360.png) · [390 px](evidencias-rc3/programacao-390.png)

## Testes manuais pendentes

- Conferência editorial final dos PDFs regenerados por Claire.
- Impressão pelo diálogo nativo com escala e margens do usuário.
- Percurso em Android e iPhone físicos, WebView, teclado virtual e leitor de tela. Abertura do HTML offline em um segundo aparelho e lote de fotos reais permanecem pendentes no aceite geral.

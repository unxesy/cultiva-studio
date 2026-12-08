# CULTIVA Studio · Consolidação das auditorias da RC.1

A base auditada foi a tag `v1.0.0-rc.1`, commit `bae70feacc50eff5b624b88ecf1a9ae84efe2af8`. Esta consolidação cobre as correções na branch `main` preparadas para reauditoria. Os pareceres e os resultados da RC.1 permanecem nos ambientes de origem. As folhas deste ciclo ficam em [evidencias-rc2](evidencias-rc2/).

## Claire

| ID | Tratamento e forma de conferir |
| --- | --- |
| A-01 | A extração das folhas arquivadas reproduziu as cinco páginas da programação na RC.1. A nova folha compacta capa e apresentação, mantém horário e título juntos e encaixa a figura ao lado da atividade. O auditor de PDF verifica a primeira atividade na página inicial, atividade na última e até três páginas para a demo. A programação segue o fluxo natural de impressão em documentos mais longos. |
| A-02 | Nos três PDFs da RC.1 a página 3 do catálogo começava com “Matriz talhada…”. A composição revisada liga cabeçalhos e fichas ao início dos textos, separa obras visualmente e permite a continuação de descrições extensas. A extração confere título e início de cada descrição na mesma página. A fixture de estresse conserva a continuação ao longo de páginas. |
| M-01 | `publicNumbers()` fornece os números da estrutura, do seletor, dos controles da prova, das folhas e do texto. A estrutura mantém a ordem manual. Na agenda, o número corresponde à ordem cronológica. Ocultos aparecem como “Oculto” apenas na estrutura. |
| M-02 | O texto deriva do projeto público normalizado. Horário e atividade têm uma linha em comum, dias têm inicial maiúscula e créditos de capa vêm no fechamento. Testes verificam ordem, selo, informações e contato sem rótulo. |
| M-03 | Ajustes de escala e espaçamento valem para a capa de programação em tela estreita. O teste abre o HTML portátil offline a 360 × 800 e mede a posição do primeiro dia. |
| M-04 | Contatos ganham a largura do fechamento em tela e, no PDF, ocupam uma coluna com largura própria. Rótulo e valor ficam em linhas distintas. Quebras preferenciais de identificadores usam pontos de quebra explícitos e o texto extremo pode ocupar mais linhas. O teste inspeciona o HTML a 320 px e as folhas permitem conferir o resultado impresso. |
| B-01 | O botão de dispensar a faixa usa o ícone X, nome acessível e largura mínima de 44 px. |
| B-02 | O foco de teclado está no disco, com contorno circular, e o hex vem dos tokens de Claire. |
| B-03 | “Trabalhos” usa o pigmento ativo. |
| B-04 | A modalidade ganhou contorno e distância do status. A confirmação usa Grafite e o ícone de conferência. |
| B-05 | Excluir obra ou projeto abre diálogo com Cancelar como foco inicial, ação destrutiva diferenciada e retorno de foco. Os testes percorrem cancelamento e exclusão. |
| B-06 | O menu de exportação fica na base em telas estreitas e explica onde escolher “Salvar como PDF”. |
| B-07 | Os títulos permitem hifenização em tela e quebra de palavras extremas. Na impressão os títulos preservam o texto selecionável sem hifens automáticos inseridos pelo Firefox. A qualidade da hifenização em tela depende do dicionário do navegador. |
| B-08 | Os fatos da agenda compartilham a largura da coluna de rótulos. |
| B-09 | A seleção rola até o início do item e reserva espaço para a etiqueta. |
| B-10 | A prova oferece um botão nativo nomeado com número e título. Links e os demais controles continuam independentes. A árvore de acessibilidade e a ativação por Enter estão cobertas em Playwright. |
| O-01, O-02, O-03, O-04 | Hierarquia da entrada, lockup, legibilidade do logotipo e ajuste de escala por comprimento dependem da próxima revisão artística. Os ativos originais da marca foram preservados. |
| O-05 | Estrutura e Inspetor ganharam nomes de região. Uma rota de Tab específica para a prova pode ser avaliada com leitor de tela. |
| O-06, O-07 | Altura cumulativa da interface, posição do comando de importação e margem de tela larga são refinamentos de composição reservados à reauditoria visual. |

## Maya

| ID | Tratamento e forma de conferir |
| --- | --- |
| M-01 | O campo Data usa o mesmo validador do importador. O valor inválido fica marcado no rascunho sem truncamento. O backup passa pelo parser v1 antes do download. O teste digita um ano de cinco dígitos, confere a data anterior no backup e reimporta o arquivo. |
| M-02 | A fila do projeto processa fotos sequencialmente a partir do estado atual. A barra indica processamento até esvaziar a fila. A saída é protegida e a faixa de arquivos recusados sobrevive à troca de painel. Playwright exercita a troca de painel e a tentativa de saída durante o lote. |
| M-03 | URLs HTTP(S) válidas gravam durante a edição. Rascunhos inválidos permanecem associados ao item, têm aviso e podem ser corrigidos ou descartados explicitamente. A recarga de URL válida sem desfocar e a troca com valor inválido estão cobertas. |
| M-04 | A saída interna aguarda a escrita, e a aplicação registra `beforeunload` enquanto houver trabalho não confirmado. Em falha, oferece backup e nova tentativa. Uma escrita confirmada limpa somente o erro de armazenamento. O teste verifica cancelamento do evento e recuperação após falha de quota simulada. |
| B-01 | O PDF mantém o recorte explícito, verificado sob mídia de impressão. A opção padrão mantém a figura inteira. |
| B-02, B-03 | Corrigidos com Claire M-01 e M-02. O HTML representa contatos sem rótulo em uma lista, sem termo vazio. |
| B-04 | Travas síncronas impedem reentrada durante abertura, importação e ações de biblioteca. Playwright reproduz dois cliques no link da demo e verifica que a biblioteca contém uma cópia. |
| B-05 | Leituras WebP e JPEG conferem limites antes de acessar o buffer. Mover, duplicar e excluir usam o estado corrente por ID. Os testes incluem cabeçalhos truncados e CRUD. |
| O-01 | Títulos compostos apenas por espaços usam `Material.html` e `Projeto.cultiva.json`, verificados em Playwright. Alterações de memória em larga escala ficam pendentes de medições em aparelho de entrada com carga real. |

## Verificações da RC.2

| Comando | Resultado observado |
| --- | --- |
| `npm.cmd run typecheck` e `npm.cmd run lint` | Sem erros. |
| `npm.cmd test` | 15 casos aprovados. |
| `npm.cmd run build` | Build estático concluído. |
| `npm.cmd run test:e2e -- --workers=3 --reporter=list` | 44 aprovados, zero falhas e três repetições puladas por configuração no Edge. Esses casos são subdiretório, fixtures visuais e lote sintético, executados no Chrome. |
| `python tests/auditar_pdf.py` | 12 PDFs A4, 48 páginas, zero falhas. [Resultado por arquivo](evidencias-rc2/verificacao-pdf.json) |

As páginas foram rasterizadas e inspecionadas em Chrome 159.0.8154.58, Edge 158.0.4370.61 e Firefox 162.0. Em cada navegador, programação ficou em duas páginas, catálogo em seis, portfólio em quatro e o caso de estresse em quatro. Capa e primeira atividade dividem a abertura da programação. Os créditos fecham a segunda página com atividades. O início da descrição curatorial da obra Nº 01 fica na página da sua ficha. O último texto de catálogo pode continuar na folha seguinte no Firefox, depois de começar junto do título. [Chrome](evidencias-rc2/paginas-chrome.jpg) · [Edge](evidencias-rc2/paginas-msedge.jpg) · [Firefox](evidencias-rc2/paginas-firefox.jpg)

Foram exercitados HTML offline em perfil temporário, reimportação em perfil limpo e duas abas concorrentes. O lote sintético reabriu as dez imagens após recarga. [Agenda HTML a 360 px](evidencias-rc2/programacao-html-360.png) · [Medições do lote](evidencias-rc2/lote-sintetico.json)

## Testes físicos pendentes

- Android e iPhone com toque real, teclado virtual e WebView usada para o piloto.
- Dez fotos reais distintas de 3–6 MB e uma amostra real de formato recusado. O lote automatizado usa uma imagem sintética repetida.
- HTML exportado aberto offline em um segundo aparelho físico.

## Verificações manuais pendentes

- Revisão editorial independente da RC.2 pela Claire, incluindo contraste, foco e comportamento com leitor de tela.
- Percurso pelo diálogo nativo de impressão nos três navegadores, com margens e escala do usuário. As folhas desta revisão foram geradas pela automação em modo de impressão.
- Teste da URL HTTPS pública quando houver autorização e publicação.

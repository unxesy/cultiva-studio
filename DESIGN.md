# CULTIVA Studio · Direção de arte
**Prelo & Sulco · Direção de Claire · Especificação para a primeira entrega**

[Abra as quatro pranchas conceituais da Claire](design/Conceito-Prelo-e-Sulco.html) depois de extrair o pacote. Elas apresentam marca, paleta e tipografia, editor e materiais exportados. A terceira prancha permite experimentar a troca de pigmento. As pranchas são referência de conceito. As especificações definitivas estão em [BRAND](docs/design/BRAND.md), [COMPONENTS](docs/design/COMPONENTS.md) e [GALERIA](docs/design/GALERIA.md), com as decisões de integração do ARCHITECTURE.md.

## Marca e cor

O símbolo aproxima o C de dois sulcos ao redor de uma semente. Preservar a assimetria dos terminais e a semente em Urucum. Usar a variante reduzida da prancha em tamanhos inferiores a 24 px. O fio com dobra e a numeração “Nº” pertencem à composição editorial.

| Token | Cor | Uso |
|---|---|---|
| Papel | #F3EEE4 | Superfícies claras do editor |
| Mesa | #E8E0D1 | Área ao redor da folha |
| Prova | #FBF8F2 | Fundo da folha na tela |
| Fio | #D6CCBA | Filetes e divisórias decorativas |
| Grafite | #5E5850 | Metadados e texto secundário |
| Tinta | #1D1A17 | Leitura principal e opção de pigmento |
| Urucum | #B5432A | Semente e ação principal |
| Anil | #2E3D6B | Pigmento inicial do catálogo |
| Ocre | #7E5A12 | Pigmento inicial do portfólio |
| Musgo | #43573A | Pigmento inicial da programação |

Urucum sobre Papel tem razão de contraste aproximada de 4,78:1. Sobre Mesa, 4,21:1. Para texto pequeno sobre Mesa, escolher Tinta ou Grafite. Para o botão Urucum, usar texto branco. Estado selecionado recebe também contorno e indicação textual ou ícone. Fio serve para decoração. Usar contorno de maior contraste quando a borda for necessária para identificar um controle.

## Tipografia e navegação

Fraunces conduz capa e títulos. Geist serve aos controles e à leitura contínua. Geist Mono distingue horários, datas e números de obra. Empacotar as fontes localmente com as licenças correspondentes. Configurar alternativas serif, sans-serif e monospace e conferir a exportação com essas alternativas. Uma data longa ou um título em duas linhas deve aumentar o bloco verticalmente.

| Superfície | Composição e interação |
|---|---|
| Desktop | Estrutura à esquerda, prova central e edição/acabamento à direita. Clicar em uma obra na prova seleciona a mesma obra na estrutura e abre seus campos no inspetor. |
| Celular | Abas Editar e Visualizar. No editor, um seletor de item substitui a coluna lateral. Manter item e posição de leitura ao alternar. Exportação acessível por toque. |
| Teclado e leitor de tela | Nomes visíveis nos campos, foco perceptível, subir/descer por botão e retorno do foco após exclusão. Imagens informativas recebem descrição. |
| Gravação | Apresentar “Salvando…”, “Salvo neste navegador” ou a falha real com opção de backup. Cópia de texto oferece seleção manual quando a área de transferência estiver indisponível. |

## Estilo Galeria em três materiais

- **Catálogo.** Dar prioridade à reprodução inteira da obra. Abaixo dela vêm título, autoria e ficha técnica. Reservar o recorte de capa para imagens que o comportem. Associar o crédito à imagem correspondente.
- **Portfólio.** Abrir com identificação e apresentação. Cada trabalho evidencia título, papel da pessoa ou coletivo e resultado descrito pelo autor. Fechar com o contato informado.
- **Programação.** Data e local precisam ser localizáveis numa leitura rápida em tela estreita. Agrupar atividades por dia e destacar condições de entrada em texto. Exibir os recursos de acessibilidade confirmados em cada atividade.

**Prova de saída.** Imprimir em A4 com margens consistentes, interface oculta e texto selecionável. Manter imagem e legenda próximas. Permitir quebra de descrições maiores que uma página. Verificar legibilidade também com fundos de impressão desativados. O HTML adapta a mesma hierarquia à largura disponível. Só exibir numeração de página quando corresponder à paginação efetiva.

**Revisão da Claire.** Conferir uma capa e uma página interna por modalidade, em celular e em PDF. Examinar títulos longos, ausência de foto e contraste dos estados de foco. Os exemplos devem trazer identificação de demonstração. As demos da v1 usam imagens produzidas para a demonstração. O enquadramento padrão de capa é inteiro; recorte apenas por escolha explícita. O colofão fixo “Composto no CULTIVA Studio” aparece em PDF e HTML, mas não no texto copiado.

Usar o token Contorno #7D766B de Claire nas bordas de controle. Não introduzir o segundo token sugerido por Maya. O render editorial deve prever imagens opcionais em atividades de programação.

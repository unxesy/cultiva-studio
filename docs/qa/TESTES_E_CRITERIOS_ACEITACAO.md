# CULTIVA Studio — Cenários de Teste Funcional e Critérios de Aceitação

**Responsável:** Maya  
**Data:** 08/12/2026  
**Ferramentas previstas:** Vitest (domínio, validação, normalização e exportadores) · Playwright (percursos desktop/mobile) · Verificação manual em dispositivos reais e navegadores alvo (Chrome, Edge, Firefox e celular).

---

## 1. Cenários de teste funcional

### Bloco A — Entrada, demos e biblioteca local

| ID | Cenário | Pré-condição / Entrada | Resultado esperado observável | Camada |
| :--- | :--- | :--- | :--- | :--- |
| **CT-01** | Deep link de demo válido | Acessar `/?demo=catalogo`, `/?demo=portfolio` e `/?demo=programacao` | Abre diretamente uma **cópia independente** da modalidade correta com o pigmento inicial correspondente (`anil`, `ocre` ou `musgo`) e sinalização clara de exemplo demonstrativo. | Playwright |
| **CT-02** | Deep link inválido | Acessar `/?demo=inexistente` | Não exibe erro quebrado; abre a tela de seleção de modalidade/biblioteca. | Playwright |
| **CT-03** | Preservação de projetos ao reabrir demo | Ter Projeto A editado e salvo; abrir `/?demo=programacao` novamente | Cria nova cópia independente da demo sem sobrescrever nem apagar o Projeto A na biblioteca local. | Vitest + Playwright |
| **CT-04** | Criação em branco e exclusão segura | Criar projeto em branco; acionar exclusão | Exige confirmação explícita antes de apagar; após exclusão, o projeto some da biblioteca e o foco retorna a um elemento previsível. | Playwright |

### Bloco B — Motor de edição e integridade de dados

| ID | Cenário | Pré-condição / Entrada | Resultado esperado observável | Camada |
| :--- | :--- | :--- | :--- | :--- |
| **CT-05** | CRUD completo nas 3 modalidades | Em Catálogo, Portfólio e Programação: criar item, editar campos específicos, duplicar, reordenar (subir/descer por botão), ocultar e excluir | Todas as operações funcionam sem erros no console; duplicar gera um **ID novo** distinto do original; reordenação reflete na prova; na agenda, somente nos empates e no grupo sem data. | Vitest + Playwright |
| **CT-06** | Sincronia estrutura ↔ prova ↔ inspetor | Desktop: clicar em um item na prova visual | Seleciona o mesmo item na coluna de estrutura à esquerda e abre seus campos no inspetor à direita. | Playwright |
| **CT-07** | Persistência em IndexedDB e recarga | Editar título e horário na demo de programação; aguardar status `"Salvo neste navegador"`; recarregar a página (`F5`) | Alterações permanecem intactas após recarga; demais projetos na biblioteca continuam íntegros. | Playwright |
| **CT-08** | Tratamento de falha de gravação | Simular erro de escrita/quota no storage | Edição continua preservada em memória, exibe aviso honesto de falha (nunca "Salvo neste navegador") e oferece botão funcional para baixar backup `.cultiva.json`. | Vitest + Playwright |

### Bloco C — Regras específicas por modalidade

| ID | Cenário | Pré-condição / Entrada | Resultado esperado observável | Camada |
| :--- | :--- | :--- | :--- | :--- |
| **CT-09** | Ordenação, desempate e data indefinida (Programação) | Carregar `testes/fixtures/fixture-agenda-ordenacao.cultiva.json` | 1) Item oculto (`oculta-dia10`) não aparece na prova/saídas; 2) Dia `2026-12-12` vem antes de `2026-12-15`; 3) No dia 12: `09:30` -> `Empate A (14:00)` -> `Empate B (14:00)` (preservando ordem manual!) -> item sem horário; 4) Itens sem data vão para a seção **"Data a confirmar"** preservando ordem manual (`Sem Data B` antes de `Sem Data A`). | Vitest + Playwright |
| **CT-10** | Acessibilidade e entrada nunca inferidas | Item de programação sem `accessibility` e sem `admission` | Prova, PDF, HTML e texto omitem os campos; jamais imprimem "Acessível", "Gratuito" ou ícone afirmativo por padrão. | Vitest |
| **CT-11** | Proporção integral e ausência de foto (Catálogo) | Carregar `demos/demo-catalogo.cultiva.json` | Obra vertical (`obra-01`, `600×800`) e quadrada (`obra-04`, `720×720`) aparecem inteiras sem corte; `obra-05` (sem imagem) renderiza ficha limpa sem ícone de imagem quebrada; `obra-06` (`hidden: true`) fica oculta nas saídas. | Playwright + Manual |
| **CT-12** | Validação de link externo (Portfólio) | Testar `https://example.org/...` (válido) e `fixture-url-invalida.invalido.json` (`javascript:alert(1)`) | Apenas `http://` e `https://` são aceitos e renderizados como link seguro (`rel="noopener noreferrer"`); protocolos inseguros são rejeitados na validação/importação. | Vitest |

### Bloco D — Imagens, backup e segurança

| ID | Cenário | Pré-condição / Entrada | Resultado esperado observável | Camada |
| :--- | :--- | :--- | :--- | :--- |
| **CT-13** | Estresse de 10 fotos reais de celular | Enviar 10 fotos JPEG/PNG/WebP entre 3 MB e 6 MB em sequência no mesmo projeto | Processamento sequencial sem travar a aba; imagens redimensionadas/comprimidas localmente; registro do tamanho final total; recarga reabre todas as 10 fotos intactas. | Manual + Playwright |
| **CT-14** | Arquivo não suportado em lote de fotos | Enviar 1 arquivo inválido (ex.: `.pdf` ou `.heic` corrompido) junto com imagens válidas | Identifica claramente o arquivo recusado, mantém as imagens válidas intactas e não quebra o documento aberto. | Vitest + Manual |
| **CT-15** | Ciclo completo de backup em perfil limpo | Exportar `.cultiva.json` com fotos, descrição, tema escolhido, ordem alterada e 1 item oculto; abrir perfil/aba anônima limpa e importar | Reconstrói 100% do estado: fotos, textos, pigmento, ordem dos itens e o item oculto (`hidden: true`) preservado no editor. | Playwright |
| **CT-16** | Rejeição segura de backups inválidos | Tentar importar `fixture-versao-futura.invalido.json`, `fixture-id-duplicado.invalido.json`, `fixture-asset-ausente.invalido.json` e `fixture-url-invalida.invalido.json` | Validação bloqueia antes de gravar, exibe explicação legível do motivo e mantém o projeto atualmente aberto intacto. | Vitest + Playwright |
| **CT-17** | Escapamento de texto / proteção XSS | Carregar `testes/fixtures/fixture-estresse-tipografia.cultiva.json` e exportar HTML portátil | Literais `<script>alert('xss')</script>` e `<img src=x onerror=alert(1)>` são exibidos como texto comum e **não executam script** no editor nem no HTML exportado. | Vitest + Playwright |

### Bloco E — Exportações, mobile e direção de arte

| ID | Cenário | Pré-condição / Entrada | Resultado esperado observável | Camada |
| :--- | :--- | :--- | :--- | :--- |
| **CT-18** | Exportação PDF editorial | Imprimir/Salvar PDF das 3 demos + `fixture-estresse-tipografia.cultiva.json` em Chrome, Edge e Firefox | Formato A4 com margens consistentes, zero controles do editor visíveis, texto selecionável, imagem e legenda juntas, descrição maior que 1 página quebra sem decepar linhas, legível mesmo com "Gráficos de segundo plano" desativado. | Manual (3 navegadores) |
| **CT-19** | HTML portátil offline + Texto para WhatsApp | Exportar `.html` e clicar em "Copiar texto" nas 3 demos | 1) O `.html` abre em outro aparelho/aba com **rede desligada**, sem scripts nem requisições externas de recursos, exibindo imagens, estilo e ordem coerentes com a prova; 2) O texto copiado mantém a ordem pública exata, omite itens ocultos e campos vazios, e oferece caixa de seleção manual se `navigator.clipboard` falhar. | Playwright + Manual |
| **CT-20** | Fluxo mobile completo e acessibilidade | Testar em viewport mobile (`360×800` / celular real) + navegação por teclado | Abas `Editar` e `Visualizar` funcionam sem corte horizontal; seletor de item mantém o item selecionado e a posição aproximada ao alternar; campos têm labels visíveis; foco de teclado perceptível; contraste conferido pela Claire. | Playwright + Manual |

---

## 2. Critérios objetivos de aceitação (Definition of Done)

Para alinhar engenharia e cronograma, a liberação ocorre em **dois portões objetivos**:

### Gate 1 — Liberação do Piloto para envio aos parceiros (alvo: 09/12)
Executar os testes locais primeiro; obter autorização de Arthur para publicar; então verificar URL e percurso no celular. A demo de uma modalidade só pode ser enviada por mensagem a um contato externo quando **100% dos itens abaixo estiverem verificados**:
- [ ] URL pública HTTPS publicada e acessível (testada em celular fora da rede local / aba anônima).
- [ ] Deep link `?demo=<modalidade>` abre cópia independente em celular sem cadastro e com aviso claro de demonstração.
- [ ] Percurso principal do parceiro validado no celular real: trocar título + 1 detalhe -> alternar para Visualizar -> copiar texto para WhatsApp e gerar PDF (ou orientação visível para abrir no navegador caso esteja em WebView).
- [ ] PDF e HTML exportados dessa modalidade conferidos sem controles vazados, sem cortes indevidos de imagens ou texto e com textos legíveis.
- [ ] Pelo menos 1 PDF demonstrativo já gerado pela própria ferramenta e revisado visualmente pela Claire para envio junto ao convite.
- [ ] Controle interno registrando explicitamente quais testes da v1 completa ainda estão pendentes.

### Gate 2 — Fechamento Técnico da v1.0 (alvo: 10/12)
- [ ] Suíte automatizada **Vitest** verde cobrindo normalização, ordenação de agenda, validação Zod (inclusive as 4 fixtures inválidas), gerador de texto e gerador de HTML.
- [ ] Suíte **Playwright** verde cobrindo percurso desktop e mobile das 3 modalidades.
- [ ] Teste real de **10 fotos de celular (3–6 MB)** concluído com registro de peso inicial vs peso final e reabertura após recarga.
- [ ] Exportação PDF validada em **Chrome, Edge e Firefox** (anotar versões e aparelhos efetivamente testados).
- [ ] Arquivo `.html` exportado aberto **sem internet** em segundo dispositivo de teste.
- [ ] Revisão final da **Claire** concluída: capa + página interna por modalidade (celular e PDF), títulos longos (`fixture-estresse-tipografia`), ausência de foto e contraste de foco.
- [ ] Zero erros de ESLint / TypeScript (`tsc --noEmit`) e build de produção limpo.

### Complementos da consolidação

- Confirmar selo isDemo em PDF, HTML, texto e backup após recarga e reimportação; dispensar faixa não remove selo.
- Conferir crédito e alt da capa, opção de recorte e imagem de atividade; em exportação não mostrar controles.
- Importação de dados malformados: MIME incorreto, data URL inválida, dimensões/payload acima dos limites, IDs duplicados, recurso ausente e falha de gravação; garantir estado anterior.
- Recarregar deep link após criação da cópia deve retomar a mesma edição. Voltar e abrir exemplo explicitamente cria nova cópia. Projetos duplicados permanecem independentes.
- Conferir viewport de 320 CSS px e textos/URLs longos sem rolagem horizontal. Validar a saída em PDF com dados extensos, sem exigir número fixo de páginas.
- Testar o HTML autônomo com rede desabilitada e confirmar as fontes incorporadas e fallback. Registrar testes que não puderem ser executados.

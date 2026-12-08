# CULTIVA Studio · Arquitetura
**Contrato de integração consolidado · 08/12/2026**

O navegador mantém o documento, processa as imagens e produz os arquivos. A hospedagem distribui a aplicação estática e os exemplos. Cada frente pode trabalhar sobre o mesmo projeto de demonstração desde o primeiro dia.

| Parte | Escolha | Responsabilidade |
|---|---|---|
| Aplicação | React, TypeScript e Vite | Entrada, seleção de projetos e editor responsivo |
| Interface | CSS Modules, propriedades CSS e Lucide | Componentes acessíveis e identidade da Claire |
| Estado ativo | Zustand | Documento em edição, seleção e estado de gravação |
| Persistência | IndexedDB via Dexie | Documentos e imagens comprimidas, gravados em transações |
| Entrada e saída | Zod e adaptadores locais | Validar formato e versão, importar e exportar |
| Qualidade e publicação | Vitest, Playwright, ESLint, Prettier, GitHub Actions e Pages | Testes de domínio e de percurso, build estático e publicação após liberação |

## Contrato do documento v1

Os nomes abaixo são o contrato de integração da v1. Identificadores persistentes são strings. Datas de agenda usam AAAA-MM-DD e horários civis HH:mm. Os metadados de criação e edição usam instantes ISO com fuso. Campo opcional vazio é omitido da saída pública.

| Campo | Forma e regra |
|---|---|
| schemaVersion, id, kind | Versão inteira 1, ID do projeto e discriminante catalogo, portfolio ou programacao |
| meta | title e initiative como texto. subtitle, introduction, period, credits, coverAssetId, coverAlt e coverCredit são strings opcionais. contacts é lista opcional de pares label/value (strings). coverFit opcional: contain (padrão) ou cover (recorte explícito). |
| isDemo | Booleano opcional, padrão false; true persiste e identifica cópias de exemplos e suas saídas. |
| theme | style igual a galeria. pigment admite anil, ocre, musgo ou tinta. |
| items | Lista ordenada do tipo definido por kind. Cada item tem id, title, hidden e campos opcionais description, assetId, alt e credit. |
| Catálogo | author, year, technique, dimensions e category como textos opcionais |
| Portfólio | role, period, venue, highlight e externalUrl opcionais |
| Programação | date, startTime, endTime, venue, category, admission e ageRating opcionais. accessibility é lista de recursos informados. |
| assets | Cada registro: id, mimeType (image/jpeg, image/png ou image/webp), width e height inteiros positivos. No IndexedDB, blob: Blob. Em backup, dataUrl: string com MIME correspondente e base64. Sem caminhos externos no backup. |
| createdAt, updatedAt | Instantes do projeto. A biblioteca ordena por edição mais recente. |

**Exemplo mínimo de intercâmbio.** Este exemplo fictício serve de entrada comum para núcleo, interface e exportadores.

```json
{
  "schemaVersion": 1,
  "id": "demo-oficina-01",
  "kind": "programacao",
  "isDemo": true,
  "meta": { "title": "Oficina de gravura", "initiative": "Ateliê de Exemplo" },
  "theme": { "style": "galeria", "pigment": "musgo" },
  "items": [
    { "id": "atividade-01", "title": "Introdução à gravura", "hidden": false,
      "date": "2026-12-10", "startTime": "14:00", "venue": "Sala de criação" }
  ],
  "assets": [],
  "createdAt": "2026-12-08T12:00:00Z",
  "updatedAt": "2026-12-08T12:00:00Z"
}
```

## Fronteiras entre as frentes

- **domain/** define tipos, normalização, ordem pública e regras de validação. Comandos do editor atuam por ID. Duplicar cria ID novo. Itens ocultos permanecem no backup.
- **storage/** oferece listar, carregar, salvar como cópia e excluir. Serializa gravações por projeto. “Salvo neste navegador” aparece após confirmação da última revisão. Em falha preserva a edição em memória, mostra aviso e permite baixar o backup.
- **editor/** cuida da seleção e dos painéis. **render/** recebe o documento público normalizado e as imagens resolvidas. Não lê o estado do editor. As três modalidades compartilham capa, metadados e créditos, com corpos próprios.
- **export/** usa a mesma ordem e os mesmos valores visíveis da prova. PDF usa a folha de impressão. HTML inclui CSS e imagens locais e abre sem rede ou scripts. Texto preserva a ordem de leitura. JSON conserva os dados de edição.
- **demos/** resolve apenas os três valores de `?demo=`. Um valor desconhecido abre a seleção de modalidade. Usar caminhos de assets compatíveis com publicação em subdiretório.

## Casos de falha e testes de contrato

| Caso | Comportamento esperado |
|---|---|
| Importação inválida, versão futura, ID repetido ou imagem ausente | Validar tudo antes de gravar. Explicar o erro e preservar o projeto aberto. Um backup válido entra como cópia. |
| Foto grande ou formato não suportado | Decodificar e redimensionar localmente antes de persistir. Processar em sequência. Em falha, identificar a imagem e manter as demais. Aceitar JPEG, PNG e WebP. |
| Texto, links e arquivos de terceiros | Tratar campos como texto. Links externos admitem HTTP/HTTPS. Validar conteúdo e tamanho antes de decodificar imagens importadas. |
| Item oculto ou informação indisponível | HTML, PDF e texto omitem o item. Desconhecimento sobre entrada ou acessibilidade nunca vira indicação afirmativa. |
| Agenda incompleta ou empatada | Datas confirmadas primeiro. Atividades sem data vão em “Data a confirmar”. Preservar ordem manual entre entradas equivalentes. |
| Abertura do backup em instalação limpa | Recuperar fotos, descrição, tema, ordem e itens ocultos. Abrir a página HTML exportada com a rede desligada em outro dispositivo de teste. |

## Regras fechadas antes do primeiro commit

1. Abrir demo, importar e duplicar projeto sempre criam um ID novo de projeto. Conservar IDs dos itens e assets dentro da cópia; armazenamento de mídia escopado ao projeto (ID composto ou documento único). Recarregar um projeto aberto retoma a cópia existente, inclusive após entrada por deep link: remover o parâmetro de inicialização ou substituir a rota pelo ID estável após criar a cópia. Exclusão elimina somente sua própria mídia. Gravações serializadas não podem fazer uma revisão antiga substituir a nova.
2. `isDemo` persiste inclusive em backup importado. Exibir aviso em prova, PDF, HTML e texto enquanto true. Oferecer ação explícita para remover o selo após confirmação de que informações fictícias foram substituídas. Dispensar aviso de interface não altera o documento. Projetos em branco começam com false. Os dados de referência da Claire não são demos públicas.
3. A capa usa `coverAssetId`, descrição `coverAlt` e crédito `coverCredit`. Imagens de itens usam alt e credit; na edição aceitar rascunhos incompletos e solicitar descrição antes da saída se a imagem for informativa. Capa e itens podem usar contain por padrão; se o usuário escolher cover na capa, recortar sem afetar o arquivo original. Atividades da programação também podem exibir figura e crédito. Não criar campos não necessários para o piloto.
4. Datas devem existir no calendário e horários obedecer HH:mm. Ordenar agenda com data por dia, horários definidos primeiro e ordem manual nos empates; sem data no fim em ordem manual (sem ordenar por horário). Sem início: exibir “Horário a confirmar”, omitir fim isolado e indicar no inspetor. Fim menor que início pode representar passagem da meia-noite; permitir e sinalizar “dia seguinte”. Itens ocultos não numeram nem saem. Sugestões de acessibilidade nunca pré-marcadas; highlight no portfólio é “Destaque ou resultado”.
5. Limites iniciais propostos a verificar em aparelhos reais: 15 MiB bruto por arquivo de imagem, no máximo 24 megapixels de origem (validar dimensões antes de decodificação completa quando possível), maior lado comprimido até 1600 px; WebP qualidade 0,82, fallback JPEG 0,85 ou PNG se transparência for necessária. Processar sequencialmente, revogar URLs Blob. Backup máximo de 30 MiB (bytes, antes do parse); limitar mudanças de projeto para que o backup gerado permaneça importável. Confirmar tipo por conteúdo decodificado, dimensões e referência, MIME de data URL e payload; rejeitar referência ausente, IDs duplicados e formatos ativos como SVG importado. Nunca gravar importação parcialmente validada. Imagens sem uso podem ser removidas apenas quando não referenciadas por capa ou itens, inclusive ocultos.
6. Reutilizar renderizador e estilos Galeria. HTML resultante único, sem scripts, sem fontes remotas, sem caminhos externos de recursos; incluir fontes locais WOFF2 e suas licenças (fallback de sistema se não puder incorporá-las). Links fornecidos pelo usuário podem apontar a HTTP/HTTPS; não carregam recursos remotos automaticamente. Escapar texto/atributos, usar lista de protocolos permitidos e validar URLs reais; não aceitar HTML bruto do usuário. Em PDF, imprimir folha limpa e sem numeração de páginas artificiais; otimizar a divisão de trabalhos e rodapé sem travar descrições grandes. Em WebView, orientar a abertura no navegador externo e oferecer texto copiável.
7. Dados de execução: `demos/*.cultiva.json` são as três demos públicas (Maya), já no formato portátil, com imagens embutidas. `design/galeria/fixtures/*.json` são casos de referência visual (Claire), com caminhos locais `assets[].file` exclusivos dos testes de design; adaptar antes do parser de backup. Usar a mesma normalização para ambas. Os seis casos adicionais de `testes/fixtures/` exercitam ordenação, estresse e rejeições. Nas capturas/PDFs da Claire, diferenças decorrentes dos créditos de capa acrescentados e de ajustes de quebra de página são esperadas.
8. Vite com base relativa e links compatíveis com subdiretório Pages. Sem conta, backend, telemetria ou serviços pagos. Fixar versões realmente instaladas no lockfile após verificar os pacotes e imports de fontes. Após testes locais e autorização de Arthur, publicar o piloto; concluir o portão de QA com teste da URL pública antes de enviar a parceiros. Evidências e conversas acadêmicas mantidas fora do projeto.

**Primeira integração no PC.** Abrir a demo pública de programação, editar horário, salvar, recarregar, exportar e reimportar. Integrar as demais modalidades sobre esse percurso. Conferir PDF e texto contra a mesma entrada antes de ampliar a interface.

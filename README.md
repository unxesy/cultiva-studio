<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/apresentacao/banner-escuro.png">
  <img alt="CULTIVA Studio: uma pequena gráfica editorial para quem faz cultura. Ao lado, três folhas A4 compostas no Studio: catálogo, portfólio e programação." src="docs/apresentacao/banner-claro.png">
</picture>

<p align="center">
  <a href="https://unxesy.github.io/cultiva-studio/"><strong>Abrir o Studio</strong></a>
  &nbsp;·&nbsp;
  <a href="https://unxesy.github.io/cultiva-studio/?demo=catalogo">Catálogo</a>
  &nbsp;·&nbsp;
  <a href="https://unxesy.github.io/cultiva-studio/?demo=portfolio">Portfólio</a>
  &nbsp;·&nbsp;
  <a href="https://unxesy.github.io/cultiva-studio/?demo=programacao">Programação</a>
</p>

<p align="center">
  <a href="https://github.com/unxesy/cultiva-studio/actions/workflows/ci.yml"><img alt="Verificação" src="https://img.shields.io/github/actions/workflow/status/unxesy/cultiva-studio/ci.yml?branch=main&style=flat-square&label=verifica%C3%A7%C3%A3o&labelColor=1D1A17&color=43573A"></a>
  <a href="https://github.com/unxesy/cultiva-studio/releases"><img alt="Versão" src="https://img.shields.io/github/v/release/unxesy/cultiva-studio?include_prereleases&sort=semver&style=flat-square&label=vers%C3%A3o&labelColor=1D1A17&color=2E3D6B"></a>
  <a href="#privacidade-e-armazenamento"><img alt="Dados no seu aparelho" src="https://img.shields.io/badge/dados-no_seu_aparelho-7E5A12?style=flat-square&labelColor=1D1A17"></a>
  <a href="#licença"><img alt="Licença em definição" src="https://img.shields.io/badge/licen%C3%A7a-em_defini%C3%A7%C3%A3o-5E5850?style=flat-square&labelColor=1D1A17"></a>
</p>

Uma produtora de oficinas recebe um link pelo WhatsApp. Abre uma programação de exemplo, troca o título e o horário pelos de uma atividade sua e confere se o público vai encontrar onde e quando participar. Depois copia o texto para uma mensagem ou salva a folha em PDF.

O **CULTIVA Studio** foi feito para esse percurso. É um estúdio editorial gratuito para catálogos, portfólios e programações culturais. Funciona no navegador, dispensa cadastro e guarda o trabalho no próprio aparelho.

> [!NOTE]
> **Piloto `v1.0.0-pilot.1`.** A aplicação passou por três rodadas de auditoria e está publicada para os primeiros testes com a comunidade. Os testes em aparelhos físicos ainda estão pendentes, e todos os exemplos são fictícios. Veja as [limitações conhecidas](#limitações-conhecidas).

## Três materiais, um mesmo editor

<img alt="As três modalidades lado a lado. Em cada uma, uma página A4 do PDF e a página HTML aberta num celular: o catálogo Entre Fios e Paredes, o portfólio do Coletivo Vagalume e a Agenda Cultural de Dezembro." src="docs/apresentacao/modalidades.png">

| | Você edita | O público encontra | Experimente |
| --- | --- | --- | --- |
| **Catálogo** | Obras ou peças | Título, autoria, imagem inteira e ficha técnica. Ano, técnica, dimensões e texto curatorial, quando informados. | [Abrir a demo](https://unxesy.github.io/cultiva-studio/?demo=catalogo) |
| **Portfólio** | Trabalhos ou projetos | Quem criou, qual foi a participação, o período e o resultado. Bio, créditos e contato dão contexto ao conjunto. | [Abrir a demo](https://unxesy.github.io/cultiva-studio/?demo=portfolio) |
| **Programação** | Atividades | Dia, horário, local e condições de entrada, agrupados por dia. A acessibilidade só aparece quando o organizador confirma. | [Abrir a demo](https://unxesy.github.io/cultiva-studio/?demo=programacao) |

Cada demo abre como uma cópia sua, no seu navegador. Pode editar à vontade: o exemplo original não muda.

## Do rascunho à folha

1. **Entrar.** Comece em branco, retome um projeto da biblioteca, importe um arquivo ou abra um dos exemplos.
2. **Montar.** Edite título, apresentação, contatos e créditos. Inclua, duplique, oculte, reordene e exclua itens. Imagens locais levam descrição e crédito.
3. **Conferir.** Escolha um pigmento e revise a prova, a mesma folha que o público vai ler. Na programação, as atividades se agrupam por dia e se ordenam por horário.
4. **Guardar.** O Studio grava sozinho e só mostra “Salvo neste navegador” depois de confirmar a gravação. O backup leva o projeto inteiro, com as fotos.
5. **Distribuir.** Imprima ou salve em PDF, baixe uma página HTML que abre sem internet ou copie o texto para uma mensagem.

## No computador

<img alt="Editor no computador com a programação de exemplo aberta. À esquerda, a estrutura com as atividades numeradas. No centro, a prova com a atividade Nº 02 selecionada. À direita, o inspetor com título, data, horários e local." src="docs/apresentacao/editor-desktop.png">

A estrutura fica à esquerda, a prova no centro e o inspetor à direita. Clicar num item da prova abre os campos dele no inspetor. Tudo funciona também pelo teclado, com foco visível e nomes acessíveis.

## No celular

<img alt="Três telas de celular com a programação de exemplo: o modo Editar com os campos da capa, o modo Visualizar com a folha, e a folha de exportação aberta na base da tela." src="docs/apresentacao/celular.png">

No celular, as abas **Editar** e **Visualizar** dividem a tela, e um seletor substitui a coluna da estrutura. A exportação abre na base da tela, ao alcance do polegar.

## O que sai do Studio

<img alt="Materiais reais gerados a partir da programação de exemplo: duas páginas A4 em PDF, a página HTML aberta num celular, o texto copiado para mensagem e o arquivo de backup .cultiva.json." src="docs/apresentacao/materiais.png">

| Saída | Para quê |
| --- | --- |
| **PDF A4** | Imprimir ou anexar. A folha sai limpa, sem interface, com o texto selecionável e quebras de página que mantêm cada item junto da sua informação. |
| **Página HTML** | Um arquivo único, com fontes e imagens embutidas, sem scripts e sem nenhuma requisição externa. Abre sem internet. |
| **Texto** | Colar numa mensagem. Horário e título ficam na mesma linha, na ordem da folha. |
| **Projeto `.cultiva.json`** | Backup editável, para guardar ou continuar em outro aparelho. É validado por completo antes da importação. |

## Privacidade e armazenamento

- **Sem conta, sem servidor, sem telemetria.** A aplicação é um conjunto de arquivos estáticos. Nada do que você digita sai do navegador.
- **Os projetos ficam no IndexedDB do navegador**, separados por endereço. Limpar os dados do site apaga a biblioteca local.
- **Para trocar de aparelho, use o backup.** Baixe o `.cultiva.json` em **Exportar** e importe no outro navegador.
- **Nenhum recurso de terceiros é carregado.** As fontes vêm com a aplicação, e as exportações HTML não têm scripts nem dependem de rede.
- **Importações são tratadas como dados.** O Studio valida o formato, os tipos de imagem pelo conteúdo e os limites de tamanho antes de gravar qualquer coisa.

## Desenvolvimento

O Studio requer Node.js 24 e npm.

```powershell
npm ci
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento em `127.0.0.1:5173` |
| `npm run typecheck` · `npm run lint` | TypeScript e ESLint |
| `npm test` | Testes de domínio (Vitest) |
| `npm run build` · `npm run preview` | Build estático com caminhos relativos e prévia local |
| `npm run test:e2e` | Percursos no Chrome e no Edge, além dos PDFs no Firefox (Playwright) |

O guia completo, com portas, navegadores, auditor de PDF e estrutura de pastas, está em [docs/DESENVOLVIMENTO.md](docs/DESENVOLVIMENTO.md).

### Stack

React 19 · TypeScript · Vite 6 · CSS Modules com tokens · Zustand · Dexie (IndexedDB) · Zod · Lucide · Vitest · Playwright. Tipografia: Fraunces, Geist e Geist Mono, empacotadas localmente.

### Arquitetura em resumo

```mermaid
flowchart LR
  subgraph Navegador
    E[editor/<br>estrutura, prova, inspetor] --> S[(storage/<br>IndexedDB via Dexie)]
    E --> D[domain/<br>tipos, validação, ordem pública]
    D --> R[render/<br>folha Galeria normalizada]
    R --> X[export/<br>PDF · HTML · texto · JSON]
  end
  P[GitHub Pages<br>arquivos estáticos] --> E
```

Um único render público serve a prova e todas as exportações. Por isso o que você confere é o que sai. Itens ocultos ficam no backup, mas nunca na saída pública. O contrato de dados e as decisões estão em [ARCHITECTURE.md](ARCHITECTURE.md).

## Qualidade

Cada envio para a `main` passa por verificação automática: instalação reproduzível, TypeScript, ESLint, testes de domínio, build e os percursos de navegador no Chrome, no Edge e no Firefox.

Antes do piloto, o Studio passou por auditorias independentes, visual e editorial de um lado e técnica do outro, ao longo de três versões candidatas (RC.1 a RC.3). Os achados, as correções e as evidências (PDFs dos três navegadores, capturas e medições) estão em [docs/qa](docs/qa/):

- [Critérios de aceitação](docs/qa/TESTES_E_CRITERIOS_ACEITACAO.md)
- [Resultados da implementação inicial](docs/qa/RESULTADOS.md)
- [Consolidação da RC.2](docs/qa/CONSOLIDACAO-RC2.md)
- [Fechamento da RC.3](docs/qa/FECHAMENTO-RC3.md)

## Limitações conhecidas

- **Testes em aparelhos físicos pendentes.** Falta o percurso em Android e iPhone reais (toque, teclado virtual e WebView do WhatsApp), a impressão pelo diálogo nativo com margens e escala do usuário, o HTML offline aberto num segundo aparelho, o leitor de tela e um lote de fotos reais. Os percursos de celular foram verificados por emulação.
- **Dados presos ao navegador.** Não há sincronização. O backup é o único meio de levar um projeto para outro aparelho ou endereço.
- **PDF pelo navegador.** O PDF sai do diálogo de impressão do próprio navegador. Dentro de aplicativos de mensagem, é preciso abrir a página no navegador do aparelho.
- **Hifenização.** Em títulos muito longos e telas estreitas, a quebra depende do dicionário de hifenização do navegador.
- **Um estilo editorial.** A v1 oferece o estilo Galeria com quatro pigmentos. Arquivo, Gazeta, cards para stories, importação por planilha e histórico de alterações ficam para depois.
- **Imagens.** JPEG, PNG e WebP, com até 15 MiB e 24 megapixels por arquivo. As imagens são redimensionadas no aparelho antes de gravar.

## Documentação

| Para | Leia |
| --- | --- |
| Entender o produto e o piloto | [PRODUCT.md](PRODUCT.md) |
| Integrar ou alterar o código | [ARCHITECTURE.md](ARCHITECTURE.md) · [docs/DESENVOLVIMENTO.md](docs/DESENVOLVIMENTO.md) · [AGENTS.md](AGENTS.md) |
| Identidade visual e composição | [DESIGN.md](DESIGN.md) · [Marca](docs/design/BRAND.md) · [Componentes](docs/design/COMPONENTS.md) · [Galeria](docs/design/GALERIA.md) |
| Contribuir ou relatar um problema | [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) |
| O que mudou | [CHANGELOG.md](CHANGELOG.md) |

## Créditos

**Desenvolvido pela UNXESY**, a iniciativa de Arthur ([@unxesy](https://github.com/unxesy)) para colaboração entre pessoas e personagens de IA em tecnologia, ciência e estudos.

| | |
| --- | --- |
| Coordenação e decisão final | Arthur |
| Direção de arte, identidade **Prelo & Sulco** e auditoria visual | Claire |
| Exemplos de demonstração e auditoria técnica | Maya |
| Implementação | Codex, agente de engenharia, a partir das especificações da equipe |

Claire e Maya são personagens de IA da UNXESY. Todas as obras, pessoas, locais e eventos dos exemplos são fictícios, e as imagens das demos foram produzidas para a demonstração.

**Tipografia:** [Fraunces](https://github.com/undercasetype/Fraunces) (The Fraunces Project Authors), [Geist e Geist Mono](https://github.com/vercel/geist-font) (The Geist Project Authors), todas sob a SIL Open Font License 1.1. Os textos das licenças estão em [`public/licenses/`](public/licenses/). **Ícones:** [Lucide](https://lucide.dev), licença ISC. As demais dependências e suas licenças estão em [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## Licença

O CULTIVA Studio ainda não tem uma licença de software definida. O código está aberto para consulta, mas, até a decisão, todos os direitos estão reservados aos autores. Fontes, ícones e bibliotecas mantêm as licenças originais listadas acima.

<br>

<p align="center">
  <a href="https://unxesy.github.io/cultiva-studio/"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="src/assets/brand/symbol-medium-inverse.svg">
    <img alt="Símbolo do CULTIVA Studio" src="src/assets/brand/symbol-medium.svg" width="40">
  </picture></a>
  <br>
  <sub>Composto pela UNXESY · 2026</sub>
</p>

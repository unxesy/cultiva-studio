# CULTIVA Studio · Componentes da interface

**Especificação v1 · Claire · 08/12/2026**

Escopo: somente o que a primeira versão oferece (PRODUCT.md). **Não desenhar nem exibir** Arquivo, Gazeta, stories, planilha ou histórico. A prancha de direção mostrava esses estilos como visão futura. Na v1 o Acabamento tem apenas Galeria.

Convenções: CSS Modules + tokens de `src/styles/tokens.css` (nunca hex no módulo). Ícones Lucide, 18 px na interface, `stroke-width: 1.75`. Alvo de toque mínimo 44 px. Desktop com ponteiro fino (`@media (pointer: fine) and (min-width: 1200px)`) pode usar 36 px em controles densos.

---

## 1. Fundamentos

### Foco
Anel global de `base.css`: 2 px Tinta + halo Papel. Não remover em nenhum componente. Na folha da prova, o item focado ganha também o contorno de seleção (ver 5.2).

### Estados de controle
| Estado | Regra |
|---|---|
| Hover | Fundo Mesa (controles neutros) ou `--c-action-hover` (ação principal) |
| Pressionado | `--c-action-active` ou Mesa + `translateY(0.5px)` |
| Desabilitado | Não usar. Na v1, comando indisponível **não aparece**. Exceção: ações de lista nos extremos (subir o primeiro item) ficam `aria-disabled` com opacidade 0,45 e explicação no `title`. |
| Selecionado | Fundo Mesa + peso 600 + `aria-current`/`aria-pressed`/`aria-selected` + ícone quando couber |
| Carregando | Rótulo muda (“Processando foto…”) + `aria-busy`. Nada de spinner sem texto. |

---

## 2. Botões

| Variante | Aparência | Uso |
|---|---|---|
| `primary` | Fundo Urucum, texto branco 500, raio 6, altura 44, padding 0 18 | **Uma** por tela: Exportar (editor), Criar (entrada), Confirmar (diálogos não destrutivos) |
| `secondary` | Fundo transparente, borda 1 px Contorno, texto Tinta | Ações comuns |
| `ghost` | Sem borda, texto Tinta, hover Mesa | Ações de linha, barra |
| `danger` | Fundo `--c-danger`, texto branco | Somente o botão final do diálogo de exclusão |
| `icon` | 44 × 44, ícone 18, `aria-label` obrigatório e tooltip igual | Subir, descer, ocultar, duplicar |

Rótulo sempre visível, exceto em `icon`. Ícone à esquerda do texto, gap 8.

## 3. Campos

- **Rótulo acima**, visível, Geist 13/500 Tinta. Ajuda abaixo em 13 Grafite. Nunca placeholder como rótulo.
- Caixa: fundo Prova, borda 1 px Contorno, raio 4, altura 44 (texto) ou mínimo 96 (área de texto, cresce até 320 e depois rola). Padding 10 12.
- Foco: anel global. Erro: borda `--c-danger` 2 px + mensagem com ícone `AlertCircle` ligada por `aria-describedby`.
- Campos opcionais marcados “(opcional)” no rótulo. Obrigatórios do contrato: só `title` e `initiative`. Um rascunho pode ficar incompleto, então não bloquear gravação.
- **Datas e horários (programação):** `<input type="date">` e `type="time"`. Exibir a data por extenso ao lado (“qui., 10 dez.”). Sem data → texto de ajuda “Vai para ‘Data a confirmar’”.
- **Lista de contatos e de acessibilidade:** linhas repetíveis (rótulo + valor) com “Adicionar contato”. Acessibilidade: texto livre, um recurso por linha, com ajuda “Inclua apenas o que o organizador confirmou.”
- **Link externo:** validar `http`/`https` ao sair do campo.

## 4. Campo de imagem (`ImageField`)

| Estado | Apresentação |
|---|---|
| Vazio | Área tracejada Contorno, 4:3, ícone `ImagePlus`, “Adicionar imagem” + “JPEG, PNG ou WebP”. Aceita toque, clique e arrastar. |
| Processando | Miniatura borrada ou área Mesa + “Processando foto… (2 de 5)”. Em sequência, nunca em paralelo. |
| Pronta | Miniatura `object-fit: contain` sobre Mesa + botões “Trocar” e “Remover”. Abaixo: **Descrição da imagem** (alt, obrigatório para salvar a imagem como informativa, com ajuda “Descreva o que aparece, para quem não vê a imagem”) e **Crédito**. |
| Falha | Mensagem com o nome do arquivo e o motivo; as outras imagens seguem. |

Na capa, uma opção “Recortar para preencher a capa” (padrão desligado → imagem inteira).

## 5. Editor

### 5.1 Estrutura do layout

| Faixa | ≥ 1200 px | 768–1199 px | < 768 px |
|---|---|---|---|
| Barra superior | Marca compacta · título do projeto · chip de modalidade · estado de gravação · Exportar | igual, título truncado | Marca (símbolo) · título · menu `⋯` (Exportar dentro) |
| Corpo | Estrutura 280 · Prova fluida (Mesa) · Inspetor 320 | Prova + Inspetor 320; Estrutura vira **seletor de item** no topo do inspetor | Abas **Editar** / **Visualizar** fixas no rodapé, 56 px |

Barra superior: altura 60, fundo Papel, filete inferior Fio. No celular, as abas usam `role="tablist"`, a selecionada com fundo Tinta e texto Papel. Ao alternar abas, **manter o item selecionado e a posição de leitura** (rolar a prova até `#<itemId>`).

### 5.2 Prova (pré-visualização)
- Fundo Mesa, folha `.g-doc` centrada, sombra `--shadow-sheet`, largura até 720 px.
- A folha é o **mesmo render** da exportação (`render/`), envolvida por uma camada de seleção do editor.
- Cada item renderizado tem `id` = id do item. A camada de seleção torna o item clicável (botão transparente sobreposto ou `tabIndex=0` no `article`/`li`, com `aria-label="Editar Nº 01, Campo arado I"`).
- Selecionado: `outline: 1.5px solid var(--c-action); outline-offset: 6px` + etiqueta mono 10 px no canto superior direito (“OBRA · Nº 01”, fundo Urucum, texto branco). Hover: `outline` 1 px Contorno.
- Itens ocultos **não aparecem** na prova. A estrutura os lista com ícone `EyeOff` e texto “oculto”.
- Imagem ausente: na prova (não na exportação), `.g-figure--missing` com “Sem imagem · adicionar”, que abre o campo.

### 5.3 Estrutura (coluna esquerda)
Seções fixas: **Capa**, **Apresentação**, **[Obras | Trabalhos | Atividades]** (contador), **Contato e créditos**.
Linha de item: 44 px, raio 4, `Nº` mono + título (uma linha, reticências). Ações aparecem no hover/foco da linha e sempre no item selecionado: subir, descer, `⋯` (Duplicar, Ocultar/Mostrar, Excluir). Botão no fim da lista: “+ Adicionar obra/trabalho/atividade” (borda tracejada Contorno, 44 px).
Programação: a estrutura mostra a ordem manual. Abaixo do contador, uma nota Grafite: “Na folha, as atividades aparecem por dia e horário.”
Após excluir, devolver o foco ao item seguinte (ou anterior, ou ao botão Adicionar).

### 5.4 Inspetor (coluna direita)
Duas abas: **Conteúdo** (campos do item ou da seção selecionada) e **Acabamento**.
Acabamento v1:
- **Estilo:** texto “Galeria” com descrição curta. Não é um seletor, porque não há outro estilo.
- **Pigmento:** `radiogroup` de 4 discos 44 px (Anil, Ocre, Musgo, Tinta). Selecionado: anel 2 px Tinta com espaço 3 px Papel + ícone `Check` branco no centro. Nome e hex visíveis abaixo (“Anil”). Padrão por modalidade em `tokens.json`.

### 5.5 Estado de gravação (`SaveStatus`)
Texto na barra, Geist Mono 11, caixa-alta espaçada, `role="status"` + `aria-live="polite"`.

| Estado | Texto | Visual |
|---|---|---|
| gravando | `SALVANDO…` | Grafite |
| confirmado | `SALVO NESTE NAVEGADOR` | Grafite + `Check` 14 |
| falha | `NÃO FOI POSSÍVEL SALVAR` | `--c-danger` + `AlertTriangle`; abre faixa com “Baixar backup (.cultiva.json)” |
| demo | `EXEMPLO · SUAS ALTERAÇÕES FICAM NUMA CÓPIA` | ver 5.6 |

Só mostrar “Salvo” após a confirmação da última revisão (ARCHITECTURE.md).

### 5.6 Faixa de demonstração (`DemoBanner`)
Logo abaixo da barra, fundo `--c-notice-bg`, texto Tinta 14, ícone `Info`: “Este é um exemplo. Ele já foi copiado para o seu navegador: o que você mudar fica só com você.” Ação ghost “Começar em branco”. A faixa pode ser dispensada, mas o selo persistente permanece até o usuário confirmar que substituiu os dados fictícios.

### 5.7 Exportar (`ExportMenu`)
Botão primário na barra (no celular, item do menu e também botão no fim da aba Visualizar). Abre popover (desktop) ou folha inferior (celular) com 4 linhas de 56 px, ícone + título + explicação:

| Ação | Ícone | Explicação |
|---|---|---|
| Imprimir ou salvar PDF | `Printer` | “Abre a impressão do navegador. Escolha ‘Salvar como PDF’.” |
| Baixar página | `FileCode` | “Um arquivo .html que abre sem internet.” |
| Copiar texto | `Copy` | “Para colar numa mensagem.” Sucesso: toast “Texto copiado”. Falha: diálogo com `<textarea readonly>` já selecionado + “Copie manualmente (Ctrl+C ou toque longo).” |
| Baixar projeto | `Download` | “Arquivo .cultiva.json para continuar em outro aparelho.” |

### 5.8 Diálogos
`<dialog>` modal, largura 420, raio 6, sombra `--shadow-pop`, padding 24. Título Fraunces 22. Exclusão: “Excluir ‘Campo arado I’?” / “Esta ação não pode ser desfeita. Se quiser guardar uma cópia, baixe o projeto antes.” Botões: Cancelar (secondary, foco inicial) · Excluir (danger).

### 5.9 Toast
Canto inferior central, fundo Tinta, texto Papel 14, raio 6, 4 s, `role="status"`. Nunca para erro que exige ação (erros vão para faixa ou diálogo).

## 6. Entrada e biblioteca

Tela de entrada (sem projeto aberto): `lockup.svg` em 56 px de altura, título Fraunces 32 “O que você quer montar?” e três cartões de modalidade (ponto do pigmento + nome Fraunces 22 + uma linha de descrição + “Começar em branco” e “Abrir exemplo”). Abaixo, “Importar arquivo .cultiva.json” (secondary) e a **biblioteca**: lista de projetos ordenada por edição mais recente, com linha de 64 px: modalidade (mono), título, “editado há 2 h”, ações Abrir / `⋯` (Duplicar, Baixar, Excluir).
Cartão: fundo Prova, borda 1 px Fio + **título e botões com contraste próprio** (a borda é decorativa), raio 6, padding 20. Em grade `repeat(auto-fit, minmax(240px, 1fr))`.
Vazio da biblioteca: “Seus projetos aparecem aqui. Eles ficam guardados só neste navegador.”

## 7. Textos fixos da interface (v1)

| Contexto | Texto |
|---|---|
| Modalidades | Catálogo · Portfólio · Programação |
| Unidades | obra/obras · trabalho/trabalhos · atividade/atividades |
| Seções | Capa · Apresentação · Contato e créditos |
| Campos (catálogo) | Título · Autoria · Ano · Técnica · Dimensões · Categoria · Texto curatorial |
| Campos (portfólio) | Título · Sua participação · Período · Local · Destaque · Descrição · Link |
| Campos (programação) | Título · Data · Início · Fim · Local · Categoria · Entrada · Classificação · Acessibilidade · Descrição |
| Grupo sem data | Data a confirmar |
| Colofão | Composto no CULTIVA Studio |

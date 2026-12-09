# Como contribuir

Obrigado pelo interesse no CULTIVA Studio. O projeto está em fase de piloto, então relatos de uso real valem tanto quanto código.

## Antes de começar

- **O repositório ainda não tem licença de software.** Até essa decisão, abra uma issue e espere a resposta antes de enviar código. Assim ninguém gasta tempo com algo que ainda não pode ser incorporado.
- **O escopo da v1 está fechado** em [PRODUCT.md](PRODUCT.md). Arquivo, Gazeta, cards para stories, planilhas e histórico de alterações dependem de uma decisão da equipe antes de qualquer implementação.
- **Problemas de segurança não vão em issues públicas.** Siga o [SECURITY.md](SECURITY.md).

## Relatar um problema ou sugerir uma melhoria

Use os modelos de [issue](https://github.com/unxesy/cultiva-studio/issues/new/choose) e conte:

- qual material você tentava produzir: catálogo, portfólio ou programação;
- em que aparelho e navegador;
- o que esperava e o que aconteceu, com uma captura, quando der.

Não anexe dados pessoais nem backups com informações reais de terceiros. Se precisar mostrar um projeto, use uma das demos ou um exemplo fictício.

## Enviar uma mudança

1. Crie uma branch a partir da `main`.
2. Rode a aplicação com `npm ci` e `npm run dev`. O guia completo está em [docs/DESENVOLVIMENTO.md](docs/DESENVOLVIMENTO.md).
3. Antes de abrir o pull request, rode:

   ```powershell
   npm run typecheck
   npm run lint
   npm test
   npm run build
   npm run test:e2e
   ```

4. Descreva no pull request o que mudou, por quê e como você verificou. Se a mudança for visual, inclua capturas no computador e no celular.

O pull request só é integrado com a verificação contínua aprovada.

## Convenções

- **Idioma.** Interface, documentação e mensagens de commit em português brasileiro.
- **Identidade.** Use somente os tokens de `src/styles/tokens.css`. Nada de hex, nomes de fonte ou cores avulsas nos CSS Modules. As regras estão em [docs/design/](docs/design/).
- **Acessibilidade.** Alvos de toque com pelo menos 44 px, foco visível, nomes acessíveis e estado selecionado que não dependa só da cor.
- **Um render só.** Prova e exportações usam o mesmo render público. Não crie caminhos paralelos para uma saída.
- **Dados.** Itens ocultos nunca aparecem na saída pública. Importações são validadas por completo antes de qualquer gravação.
- **Testes.** Um teste que falha não se cala com `skip` nem com uma asserção mais frouxa: investigue a causa.

## Conduta

Seja respeitoso e direto. A crítica vai para o trabalho, nunca para quem o fez.

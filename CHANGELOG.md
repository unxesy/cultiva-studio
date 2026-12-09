# Histórico de mudanças

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o [Versionamento Semântico](https://semver.org/lang/pt-BR/). As datas estão no formato AAAA-MM-DD.

## [1.0.0-pilot.1] · 2026-12-08

Primeira publicação pública, para o piloto com a comunidade. O produto é o mesmo aprovado na RC.3; esta versão acrescenta apresentação, documentação e infraestrutura de publicação.

### Adicionado

- README editorial com banner, modalidades, editor no computador e no celular e materiais exportados, montado sobre capturas reais da aplicação. Os roteiros que geram essas imagens ficam em `docs/apresentacao/fonte/`.
- Guia de desenvolvimento (`docs/DESENVOLVIMENTO.md`), `CONTRIBUTING.md`, `SECURITY.md` e `THIRD-PARTY-NOTICES.md`.
- Verificação contínua no GitHub Actions: TypeScript, ESLint, testes de domínio, build e percursos de navegador no Chrome, no Edge e no Firefox.
- Publicação no GitHub Pages por GitHub Actions e pacote ZIP do build anexado a cada release.
- Modelos de issue e de pull request e atualização semanal de dependências pelo Dependabot.

### Alterado

- O conteúdo técnico do antigo README passou para `docs/DESENVOLVIMENTO.md`.
- O workflow `qualidade.yml`, que rodava só em pull requests, foi substituído por `ci.yml`.

## [1.0.0-rc.3] · 2026-12-08

Correções editoriais finais, aprovadas na conferência visual.

### Corrigido

- PDF da programação: título, horário, local e condições de entrada de cada atividade ficam sempre na mesma página. O primeiro dia abre junto da sua primeira atividade.
- Perfis sociais que começam com `@` não quebram mais logo depois do símbolo.
- No HTML da programação a 360 × 800 px, o primeiro dia e o primeiro horário ficam inteiros na primeira tela.
- O auditor de PDF passou a verificar, para cada atividade, horário, local, condições e descrição completa.

## [1.0.0-rc.2] · 2026-12-08

Correções dos achados das auditorias visual e técnica da RC.1.

### Corrigido

- Programação reduzida a duas páginas A4, com capa compacta. No catálogo, cada texto curatorial fica preso à sua obra.
- Numeração pública única na estrutura, no seletor, na prova, na folha e no texto.
- Texto para mensagem derivado do projeto normalizado: horário e título na mesma linha e créditos ao final.
- Contatos sem quebra no meio de palavras, com o rótulo acima do valor.
- Diálogo próprio para exclusão, exportação como folha inferior no celular e botão nativo para editar cada item da prova.
- Datas validadas como no importador, fila sequencial de fotos, rascunhos de URL inválidos preservados com aviso e proteção contra saída com gravação pendente.

## [1.0.0-rc.1] · 2026-12-08

Implementação inicial da v1 para auditoria independente.

### Adicionado

- Catálogo, portfólio e programação sobre um único render público, comum à prova e às exportações.
- Editor responsivo com estrutura, prova e inspetor no computador e abas Editar e Visualizar no celular.
- Biblioteca local em IndexedDB com gravação serializada e estado de gravação real.
- Exportação em PDF, HTML autônomo, texto e backup `.cultiva.json` com validação completa na importação.
- Identidade Prelo & Sulco, estilo Galeria com quatro pigmentos e três demonstrações fictícias.

[1.0.0-pilot.1]: https://github.com/unxesy/cultiva-studio/compare/v1.0.0-rc.3...v1.0.0-pilot.1
[1.0.0-rc.3]: https://github.com/unxesy/cultiva-studio/compare/v1.0.0-rc.2...v1.0.0-rc.3
[1.0.0-rc.2]: https://github.com/unxesy/cultiva-studio/compare/v1.0.0-rc.1...v1.0.0-rc.2
[1.0.0-rc.1]: https://github.com/unxesy/cultiva-studio/tree/v1.0.0-rc.1

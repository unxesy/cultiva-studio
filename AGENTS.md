# CULTIVA Studio — instruções para agentes de engenharia

## Objetivo e autoridade
Implemente o produto v1 conforme PRODUCT.md, ARCHITECTURE.md e DESIGN.md. ARCHITECTURE.md é a autoridade para contratos de dados e integração; PRODUCT.md delimita escopo; DESIGN.md e docs/design/ definem aparência. Os exemplos de Claire são referências visuais, não contrato concorrente. A suíte de aceitação está em docs/qa/. Em caso de divergência, mantenha o contrato consolidado e registre a decisão. Não introduza funcionalidades de expansão.

## Execução
- Inspecione a árvore e arquivos existentes antes de inicializar. Não sobrescreva os ativos/CSS da Claire nem os JSONs da Maya. Use React + TypeScript + Vite, CSS Modules/tokens, Zustand, Dexie, Zod, Vitest e Playwright.
- Instale dependências realmente necessárias e fixe as versões no lockfile. Verifique os imports das fontes e inclua as licenças correspondentes. Use base relativa para hospedagem estática.
- Construa primeiro o percurso completo da programação (demo → edição → persistência → recarga → exportação → importação). Reutilize o núcleo para as outras duas modalidades. Avance sem interromper para decisões rotineiras.
- Implemente somente um render público normalizado por modalidade, comum à prova e às exportações. Não implemente backend, autenticação, telemetria ou dependência de serviço pago.
- Mantenha itens ocultos no backup, nunca na saída pública. Valide integralmente arquivos importados antes de salvar. Não execute conteúdo importado nem confie em URL ou MIME declarado.
- Use as demos de demos/ no produto e as fixtures de design/ apenas em validação visual, adaptando os caminhos de mídia locais. Sinalize exemplos fictícios até confirmação explícita de substituição.
- Interface em português brasileiro, acessível por teclado e toque, com estados reais de gravação. Preserve o conceito Prelo & Sulco e os tokens.
- Teste as funções puras, os fluxos desktop/mobile e os casos de erro. Execute typecheck, lint, testes e build quando a implementação permitir. Nunca declare testes não executados como aprovados. Registre comandos, resultados, capturas e limitações de ambiente.
- Não altere a árvore simultaneamente com outro agente sem delimitação de arquivos. Não faça deploy, push externo ou divulgação até autorização de Arthur. Não inclua conversas ou dados acadêmicos no repositório.
- Entregue mudanças e um resumo objetivo de implementação, verificações executadas, riscos e próximos testes manuais. Se bloqueado, avance no restante e informe o bloqueio específico.

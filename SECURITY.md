# Segurança

## Versões atendidas

| Versão | Recebe correções de segurança |
| --- | --- |
| `1.0.0-pilot.x` (piloto publicado) | Sim |
| Versões candidatas `1.0.0-rc.x` | Não |

## Como relatar uma vulnerabilidade

**Não abra uma issue pública.** Use o relato privado do GitHub:

1. Abra a aba [Security](https://github.com/unxesy/cultiva-studio/security) do repositório.
2. Escolha **Report a vulnerability**.
3. Descreva o problema, os passos para reproduzir e o impacto que você espera. Se um arquivo de projeto for necessário, envie um exemplo mínimo e fictício.

A equipe confirma o recebimento assim que puder, combina com você o prazo de correção e dá o crédito na release, se você quiser. O projeto não tem programa de recompensa.

## O que está no escopo

O CULTIVA Studio é uma aplicação estática, sem servidor nem contas. Os pontos mais sensíveis são:

- **Importação de `.cultiva.json`.** Arquivos de terceiros não podem executar código, gravar dados parcialmente validados nem contornar os limites de tamanho e de imagem.
- **Página HTML exportada.** Ela não deve conter scripts nem carregar recursos externos, e texto e links do usuário precisam chegar escapados.
- **Links fornecidos pelo usuário.** Só HTTP e HTTPS são aceitos.
- **Isolamento local.** Os dados de um projeto não podem vazar para outro projeto nem para outra origem.

Ficam fora do escopo problemas que exigem acesso prévio ao aparelho ou ao perfil do navegador da vítima e relatos de ferramentas automáticas sem demonstração de impacto.

# Prompt inicial da implementação

Objetivo: implementar o `docs/BRIEF.md` com UI/UX de produção, respeitando os ADRs. Nada fora do BRIEF.

## Antes de codar

1. Leia só `AGENTS.md` e `docs/BRIEF.md`.
2. Conduza você mesmo a entrevista (skill `decision-interview`, uma rodada, no máximo 4 perguntas). Subagentes não perguntam.
3. Grave os ADRs em `docs/adr/`, atualize o índice e faça um commit (`docs(adr): registra decisões iniciais`). Responda só com a tabela (n, decisão, escolha).
4. Espere minhas respostas. Sem resposta, adote a recomendada e marque "Decidido por: agente (default)".
5. Rode `/impeccable init` uma vez (gera `PRODUCT.md` e `DESIGN.md`) e espelhe os tokens em `src/app/tokens.css`.
6. Acione o subagente `planner` sem pedir aprovação.

## Orçamento: 3 horas (teto de 4)

| Etapa | Tempo |
| --- | --- |
| Entrevista e ADRs | 10 min |
| init, planner e tarefas | 15 min |
| Cada fatia (até 4) | até 25 min |
| UX-QA e acabamento | 30 min |
| Fechamento | 15 min |
| Folga | 35 min |

Estourou? Corte escopo, nunca qualidade. Nada fora do BRIEF.

## Por tarefa

1. Subagente `implementer` na próxima tarefa (`make next-task`).
2. `make verify-full` verde, PR para `master`, checks verdes, squash merge (`make pr`, `make pr-merge`).
3. Se a próxima fatia for independente, pode começar em outra branch enquanto o CI roda.
4. Conflito de reserva resolvido no banco, com teste de concorrência em PostgreSQL real.
5. `ux-qa` roda só 2 vezes: após a fatia com as telas principais e no fechamento.

Se os tokens acabarem, sigo pelo `docs/RUNBOOK.md`.

## Regras

- Git: branch própria, um PR por fatia, Conventional Commits, sem commit direto na `master`, sem `--no-verify`, sem force push, sem merge com check vermelho.
- Qualidade: TDD, zero comentários, camadas respeitadas, datas em UTC, nunca ler `.env`, não alterar teste para passar.
- Tokens: ler só o necessário, não reler arquivos, editar pontualmente, respostas curtas (implementer em até 3 linhas), uma skill por vez e só quando precisar.

## Pronto quando

- Tudo verde (`make verify-full` local e CI).
- Fluxo principal verificado no navegador em desktop (1280x800) e mobile (390x844).
- Tabela de tokens do README preenchida.

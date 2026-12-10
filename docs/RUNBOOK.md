# Runbook: loop manual de uma tarefa

Para seguir sem o agente. Uma tarefa por vez, uma branch e um PR por fatia.

1. `make sync` e `make next-task` (mostra o arquivo da próxima tarefa).
2. Leia `docs/tasks/NN-slug.md`, `docs/SPEC.md` e os ADRs de `docs/adr/`.
3. `make branch NAME=task/NN-slug` e `make task-start N=NN`.
4. Escreva os testes da seção "Testes primeiro" e rode `npm run test`: eles precisam falhar pelo motivo certo.
5. Implemente o mínimo para passar. Camadas: domain, application, infrastructure, app, main. Sem comentários.
6. Regra de reserva e concorrência: teste contra PostgreSQL (`make db-up`, `make db-migrate`).
7. `make verify` a cada ciclo; ao terminar, `make verify-full`.
8. Se houve decisão com alternativa real, registre em `docs/adr/` (modelo em `.claude/skills/adr/SKILL.md`).
9. `make task-done N=NN`, depois `git add -A` e `git commit -m "feat(escopo): descrição"`.
10. `make pr TITLE="feat(escopo): descrição"` (roda verify:full, faz push e abre o PR).
11. `make pr-merge` (espera o CI, squash, apaga a branch e volta à master).
12. Próxima tarefa: volte ao passo 1.

Regras: nunca commitar na master, nunca `--no-verify`, nunca force push, nunca merge com check vermelho, nunca alterar teste só para passar.

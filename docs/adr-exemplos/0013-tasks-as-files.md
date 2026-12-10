# 0013 - Tarefas em arquivos
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
Agente e humano precisam da mesma fonte de verdade para o que falta fazer.
## Decisão
Uma tarefa por arquivo em docs/tasks com frontmatter (id, slug, status, branch, pr), lida e alterada por scripts/tasks.sh.
## Alternativas
- Issues do GitHub: exigem rede e API.
- Lista no chat: se perde quando os tokens acabam.
## Consequências / trade-offs
- Ganho: funciona offline e sem agente (RUNBOOK). Custo: o status precisa ir junto no commit da fatia.

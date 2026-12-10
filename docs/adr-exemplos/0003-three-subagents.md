# 0003 - Três subagentes
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
O fluxo tem planejamento único, implementação repetida e revisão visual pontual.
## Decisão
Três subagentes: planner (uma vez), implementer (por fatia) e ux-qa (duas vezes). A entrevista fica no agente principal.
## Alternativas
- Um agente só: contexto cresce e mistura papéis.
- Mais subagentes (testes, git): handoffs e custo sem ganho claro.
## Consequências / trade-offs
- Ganho: contexto limpo por papel. Custo: subagentes não perguntam e dependem da tarefa bem escrita.

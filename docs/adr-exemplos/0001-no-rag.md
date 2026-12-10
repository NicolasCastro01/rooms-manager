# 0001 - Sem RAG
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
O projeto é pequeno e todo o contexto relevante cabe em poucos arquivos curtos.
## Decisão
Sem recuperação vetorial: o agente lê AGENTS.md, BRIEF, ADRs e a tarefa atual.
## Alternativas
- RAG sobre o repositório: infraestrutura extra e resultados menos previsíveis.
## Consequências / trade-offs
- Ganho: contexto previsível e barato. Custo: o agente precisa de arquivos bem nomeados e curtos.

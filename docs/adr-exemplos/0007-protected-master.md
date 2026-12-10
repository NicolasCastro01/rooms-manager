# 0007 - Master protegida com PR e squash
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
Sem barreira no servidor, o agente ou eu podemos publicar código quebrado.
## Decisão
Branch `master` protegida: PR obrigatório, checks verify e commit-conventions, histórico linear, só squash merge, vale para admin.
## Alternativas
- Commit direto: rápido e sem rede de segurança.
- Merge commit ou rebase: histórico mais ruidoso.
## Consequências / trade-offs
- Ganho: master sempre verde, um commit por fatia. Custo: repositório privado exige plano pago para proteger.

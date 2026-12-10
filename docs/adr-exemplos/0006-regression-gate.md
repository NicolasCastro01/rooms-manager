# 0006 - Portão de regressão
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
Agentes tendem a "consertar" testes para passar.
## Decisão
Toda mudança fecha com verify:full verde; teste não é alterado, pulado nem removido, salvo requisito mudado registrado em ADR. Hook roda verify; CI roda verify:full.
## Alternativas
- Só CI: feedback tardio.
- Só hook local: contornável com `--no-verify`.
## Consequências / trade-offs
- Ganho: regressões barradas cedo e no servidor. Custo: commits mais lentos.

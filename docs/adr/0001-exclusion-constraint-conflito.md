# 0001 - Exclusion constraint para conflito de reserva
- Status: aceita
- Data: 2026-12-10
- Decisor: agente (default)
## Contexto
BRIEF exige zero sobreposição na mesma sala, mesmo com dois cliques simultâneos.
## Decisão
Exclusion constraint PostgreSQL (`tstzrange` + GiST, extensão `btree_gist`) na tabela de reservas, por sala.
## Alternativas
- Lock pessimista `FOR UPDATE`: mais código na aplicação e risco de deadlock.
- Lock otimista com versão: sem bloqueio, mas retentativas e janela de conflito maior.
- Checar e inserir na aplicação: descartada, tem race condition.
## Consequências / trade-offs
- Ganho: garantia no banco, testável com concorrência real. Custo: exige migration SQL e a extensão `btree_gist`.

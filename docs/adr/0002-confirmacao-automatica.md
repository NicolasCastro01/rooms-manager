# 0002 - Confirmação automática da reserva
- Status: aceita
- Data: 2026-12-10
- Decisor: agente (default)
## Contexto
BRIEF não define se a reserva feita pelo usuário precisa de aprovação do admin.
## Decisão
Reserva confirmada automaticamente no momento da criação, sem estado intermediário.
## Alternativas
- Aprovação do admin: exige fila, estados extras e notificação, fora do escopo do BRIEF.
## Consequências / trade-offs
- Ganho: fluxo curto, menos telas. Custo: admin não tem controle prévio sobre reservas.

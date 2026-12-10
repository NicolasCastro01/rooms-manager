# 0004 - Decisões padrão
- Status: aceita
- Data: 2026-12-10
- Decisor: agente (default)
## Contexto
Demais itens do menu de decisões, sem alternativa discutida na entrevista.
## Decisão
Monólito modular full-stack; intervalo livre; UTC com conversão na UI; sem recorrência; cancelamento livre; sem tempo real; CSS próprio com Tailwind e tokens; calendário próprio em grade simples; testes unit + integração com PostgreSQL real + e2e; sem auditoria no MVP; execução via Docker Compose local; sem extras (lista de espera, notificação, relatório, exportação).
## Alternativas
- Front+API separados, slot fixo, fuso por recurso, recorrência semanal, cancelamento com antecedência, polling/SSE, shadcn/MUI, biblioteca de calendário, só unit com mock, log de eventos, nuvem: descartadas por custo/complexidade acima do prazo do MVP.
## Consequências / trade-offs
- Ganho: escopo mínimo e coerente com o BRIEF. Custo: menos flexibilidade futura (ex.: trocar fuso ou UI kit exige novo ADR).

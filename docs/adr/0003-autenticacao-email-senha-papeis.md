# 0003 - Autenticação por e-mail/senha com papéis
- Status: aceita
- Data: 2026-12-10
- Decisor: agente (default)
## Contexto
BRIEF distingue admin (cadastra salas) de usuário (reserva), exigindo autenticação com papéis.
## Decisão
Autenticação própria por e-mail/senha, com papel (`admin` ou `usuário`) armazenado no usuário.
## Alternativas
- OAuth: evita senha própria, mas adiciona dependência externa e configuração fora do prazo.
- RBAC granular: flexível, mas complexidade alta para só dois papéis.
## Consequências / trade-offs
- Ganho: simples e autocontida. Custo: o sistema precisa gerir hash e reset de senha.

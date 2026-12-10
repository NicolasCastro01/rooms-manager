# 0005 - Hash de senha e sessão por cookie assinado
- Status: aceita
- Data: 2026-12-10
- Decisor: agente (default)
## Contexto
ADR 0003 decide e-mail/senha com papéis, mas não a forma de hash nem onde o estado de sessão vive; SPEC só modela `users/rooms/bookings`.
## Decisão
Hash de senha com `scrypt` do módulo nativo `node:crypto` (sem dependência nova); sessão como cookie `httpOnly` assinado com HMAC-SHA256 (`SESSION_SECRET`), contendo `usuarioId` e `papel`, sem tabela de sessão.
## Alternativas
- bcrypt/argon2: dependência nativa extra e build mais pesado para o MVP.
- Sessão em tabela no banco: schema extra fora do modelo do SPEC, exigiria nova fatia de manutenção/expiração.
## Consequências / trade-offs
- Ganho: zero dependências novas, modelo de dados conforme SPEC. Custo: sessão não é revogável no servidor antes de expirar; aceitável por não haver requisito de revogação/auditoria no MVP.

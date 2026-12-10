---
name: reservas
description: Use ao tocar em domínio, aplicação ou infraestrutura de reserva de sala (criação, conflito, cancelamento).
---

# Domínio de reservas

- Intervalo `[inicio, fim)` semiaberto, sempre em UTC; `fim > inicio` é invariante de domínio, validado antes de qualquer acesso a dados.
- Bordas adjacentes não conflitam: uma reserva terminando às 11:00 não colide com outra que começa às 11:00 na mesma sala.
- Sem sobreposição por sala: garantida por exclusion constraint parcial no Postgres (`WHERE canceled_at IS NULL`), nunca por checagem da aplicação (ADR 0001). A aplicação traduz a violação da constraint em erro de domínio de conflito, não reimplementa a checagem.
- Confirmação é automática: reserva criada já é reserva confirmada, sem estado intermediário (ADR 0002).
- Cancelamento é soft-cancel (`canceled_at` preenchido) e livre, sem janela de antecedência; cancelar libera o horário porque a constraint parcial ignora linhas canceladas (ADR 0004).
- Capacidade da sala é atributo informativo; não valida número de participantes.
- Papéis: `admin` cadastra sala; `usuario` reserva e cancela apenas as próprias reservas (ADR 0003).

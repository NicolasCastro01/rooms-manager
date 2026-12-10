# SPEC - Reservas

Fonte de verdade: `docs/BRIEF.md`, `PRODUCT.md` e `docs/adr/0001..0004`. Esta SPEC não contradiz ADRs; qualquer mudança neles exige novo ADR.

## MVP (ate 8 linhas)

1. Login por e-mail/senha com papeis `admin` e `usuario`, sessao no servidor (ADR 0003).
2. Admin cadastra salas (nome, capacidade); a sala fica disponivel para reserva.
3. Usuario reserva um intervalo `[inicio, fim)` numa sala, confirmado na hora (ADR 0002).
4. O banco rejeita qualquer sobreposicao na mesma sala via exclusion constraint parcial (ADR 0001), inclusive sob cliques simultaneos.
5. Usuario ve a agenda do dia e da semana por sala, em grade propria (ADR 0004).
6. Usuario ve as proprias reservas e cancela as proprias; cancelar libera o horario.
7. Datas em UTC no banco, convertidas so na UI (regra 4 do AGENTS).

### Fora do MVP

Recorrencia, notificacoes, tempo real, auditoria (BRIEF). Registro publico/self-service e reset de senha, edicao e remocao de salas, validacao do numero de participantes contra a capacidade (capacidade e informativa), multi-tenant, OAuth, lista de espera, relatorios e exportacao (ADR 0003/0004 e PRODUCT). Sem janela de antecedencia para cancelar (cancelamento livre, ADR 0004).

## Requisitos

### Funcionais

- RF1 Autenticacao: login e logout por e-mail/senha; senha so como hash; sessao identifica usuario e papel.
- RF2 Autorizacao: cadastrar sala e exclusivo de `admin`; reservar e ver a propria agenda e de qualquer usuario autenticado; cancelar so a propria reserva.
- RF3 Salas: admin cria sala com `nome` (nao vazio) e `capacidade` (inteiro > 0).
- RF4 Reserva: usuario cria reserva com sala, `inicio` e `fim` (`fim > inicio`), confirmada no ato, sem estado intermediario.
- RF5 Conflito zero: duas reservas nao canceladas na mesma sala nunca se sobrepoem; a garantia e do banco, nao da aplicacao.
- RF6 Agenda: visao do dia e da semana por sala mostrando as reservas nao canceladas na janela.
- RF7 Minhas reservas: usuario lista as proprias reservas nao canceladas e cancela qualquer uma delas; cancelar libera o horario para nova reserva.

### Nao funcionais

- RNF1 Datas em UTC no banco (`tstzrange`); conversao de fuso apenas na UI.
- RNF2 Camadas `domain -> application -> infrastructure/app -> main`; dependencia para dentro, imposta pelo ESLint; infraestrutura so via `main`.
- RNF3 Exclusion constraint e indices especiais vao como SQL bruto em `prisma/migrations`, por limitacao do `schema.prisma`.
- RNF4 TDD obrigatorio; conflito e concorrencia testados em PostgreSQL real (ADR 0001, regra 3).
- RNF5 CSS proprio com Tailwind e tokens semanticos (`src/app/tokens.css`); calendario proprio em grade simples (ADR 0004).
- RNF6 Zero comentarios em codigo e testes (regra 7).
- RNF7 Execucao local via Docker Compose; `.env` nunca lido/exibido, usar `.env.example` (regra 5).

## Modelo de dados

Intervalo da reserva como `tstzrange` semiaberto `[inicio, fim)` em UTC: bordas adjacentes (`fim == proximo inicio`) nao conflitam. Cancelamento e soft-cancel (`canceled_at`), para que o `EXCLUDE` ignore reservas canceladas e o horario volte a ficar livre sem apagar a linha; isto nao e auditoria (nao ha trilha de acoes do sistema), e so o estado da propria reserva. Capacidade e atributo informativo da sala; nao valida lotacao.

### Entidades

- `users`: `id` (uuid/pk), `email` (unico), `password_hash`, `role` (`admin` | `usuario`), `created_at`.
- `rooms`: `id` (uuid/pk), `name` (nao vazio), `capacity` (int, `> 0`), `created_at`.
- `bookings`: `id` (uuid/pk), `room_id` (fk rooms), `user_id` (fk users), `during` (`tstzrange`, `[)`), `canceled_at` (nullable), `created_at`.

### Constraints como migration SQL (`prisma/migrations/<timestamp>_reservas/migration.sql`)

O `schema.prisma` modela `during` como `Unsupported("tstzrange")`; leitura e escrita do intervalo usam SQL/`$queryRaw` no repositorio. As constraints abaixo nao sao expressas pelo Prisma e entram na migration SQL (RNF3):

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE bookings
  ADD CONSTRAINT bookings_during_valid
  CHECK (lower(during) < upper(during));

-- exclusion constraint PARCIAL (ADR 0001): ignora reservas canceladas
ALTER TABLE bookings
  ADD CONSTRAINT bookings_no_overlap
  EXCLUDE USING gist (room_id WITH =, during WITH &&)
  WHERE (canceled_at IS NULL);
```

O indice GiST criado pela exclusion constraint cobre `(room_id, during)` filtrado por `canceled_at IS NULL`, servindo tambem as consultas de agenda por sala e janela; nenhum indice parcial adicional e necessario no MVP. `users.email` tem indice unico comum (nao parcial).

## Fatias verticais (4, nucleo primeiro)

Cada fatia e um PR proprio em `master`, implementavel de ponta a ponta com TDD. A Fatia 01 e o esqueleto andante que entrega o diferencial do produto (conflito zero garantido no banco) e, por isso, vem primeiro; as fatias seguintes ampliam a largura (gestao de salas, agenda em grade, cancelamento).

- **Fatia 01 - Nucleo: reserva sem conflito (esqueleto andante)** `docs/tasks/01-nucleo-reserva-sem-conflito.md`. Login minimo + sala/usuario de seed + reserva com exclusion constraint parcial e teste de concorrencia em Postgres real. Cria a skill de dominio `.claude/skills/reservas`. Primeira fatia com UI real (login + reservar): rodar `/impeccable shape` para criar `DESIGN.md` antes de construir tela.
- **Fatia 02 - Admin cadastra salas** `docs/tasks/02-admin-cadastra-salas.md`. Caso de uso e UI admin-only para criar sala (nome, capacidade) e listar salas; guarda por papel.
- **Fatia 03 - Agenda do dia e da semana** `docs/tasks/03-agenda-dia-semana.md`. Grade propria por sala com visao de dia e de semana em UTC convertido na UI; reservar a partir de um horario livre da grade.
- **Fatia 04 - Minhas reservas e cancelamento** `docs/tasks/04-minhas-reservas-cancelamento.md`. Lista das proprias reservas e cancelamento livre (soft-cancel) que libera o horario.

## Riscos

- `btree_gist` precisa estar habilitado na imagem do Postgres (Docker Compose, Postgres 16 contrib). Mitigar com `CREATE EXTENSION IF NOT EXISTS` na migration e teste de integracao que falha cedo se faltar.
- `tstzrange` e `Unsupported` no Prisma: ler/gravar o intervalo exige SQL bruto no repositorio; risco de mapeamento incorreto. Mitigar isolando no adaptador e cobrindo com teste de integracao.
- Flaky de concorrencia: o teste precisa de duas transacoes/conexoes simultaneas reais; sem isso o conflito nao e exercido. Mitigar com harness que abre duas conexoes e sincroniza as insercoes.
- Semantica de borda: usar `[)`; se usar `[]`, reservas adjacentes conflitam por engano. Mitigar com teste de adjacencia (fim == proximo inicio nao conflita).
- Fuso/UTC: janelas de dia e semana podem errar por 1 na virada do dia. Mitigar testando limites em UTC e a conversao so na UI.
- Soft-cancel vs constraint parcial: se o `WHERE (canceled_at IS NULL)` faltar, cancelar nao libera o horario. Mitigar com teste que recria a reserva no mesmo intervalo apos cancelar.

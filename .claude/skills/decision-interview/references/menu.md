# Menu de decisões

Formato: opção (ganho / custo). A recomendada vem primeiro.

## Alto impacto (perguntar, se o BRIEF não definir)

**Conflito de reserva** (recomendada: exclusion constraint)
- Exclusion constraint `tstzrange` + gist (garantia no banco, sem race condition, simples de testar / exige migration SQL e extensão btree_gist se combinar com recurso)
- Lock pessimista `FOR UPDATE` (controle explícito da transação / mais código e risco de deadlock)
- Lock otimista com versão (sem bloqueio / retentativas e janela de conflito maior)
- Checar e inserir só na aplicação: descartado, há race condition.

**Banco** (recomendada: PostgreSQL)
- PostgreSQL (constraints de intervalo, já no compose e no CI / precisa de container)
- SQLite (zero infra / sem exclusion constraint nem concorrência real)
- MongoDB (esquema flexível / sem garantia relacional de conflito)

**Confirmação** (recomendada: automática)
- Automática (fluxo curto, menos telas / sem controle prévio do admin)
- Aprovação do admin (controle / estados extras, fila e notificação)

**Autenticação** (recomendada: e-mail/senha com papéis)
- E-mail/senha com papéis (simples e autocontida / gestão de senha)
- OAuth (sem senha própria / dependência externa e configuração)
- RBAC granular (flexível / complexidade alta para o prazo)

## Demais decisões (adotar a recomendada no ADR "Decisões padrão")

- Arquitetura: monólito modular full-stack (recomendada; deploy único) ou front React + API (separação / dois projetos).
- Modelo de tempo: intervalo livre (recomendada; flexível) ou slot fixo (UI simples / rígido).
- Fuso: UTC com conversão na UI (recomendada) ou fuso por recurso (fiel ao local / mais regras).
- Recorrência: fora (recomendada), semanal simples (útil / mais casos de conflito) ou RRULE (completo / caro).
- Cancelamento: livre (recomendada), antecedência mínima ou só admin (mais regras e telas).
- Tempo real: nenhum (recomendada), polling (atualização simples / carga) ou SSE/WebSocket (instantâneo / infra).
- UI kit: CSS próprio com Tailwind e tokens (recomendada; coerente com tokens.css), Tailwind + shadcn/ui (acelera / mais dependências) ou MUI (completo / estilo próprio difícil).
- Calendário: próprio, grade simples (recomendada; leve) ou biblioteca (recursos prontos / peso e estilo).
- Testes: unit + integração com PostgreSQL real + e2e (recomendada) ou só unit com mock (rápido / não prova concorrência).
- Auditoria: nenhuma (recomendada no MVP) ou log de eventos (rastreável / mais código).
- Execução: Docker Compose local (recomendada) ou nuvem (acesso externo / custo e tempo).
- Extras (multi-escolha, nenhum no MVP): lista de espera, notificação, relatório, exportação.

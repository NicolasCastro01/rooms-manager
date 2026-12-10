# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Dois papéis, uma única organização (single-tenant): admin, que cadastra e mantém o inventário de salas (nome, capacidade); usuário comum, funcionário que reserva horários nas salas para suas próprias reuniões, vê a agenda do dia e da semana, e cancela só as próprias reservas.

## Product Purpose

Substituir o controle informal (planilha, quadro físico, combinado por mensagem) de reserva de salas de reunião compartilhadas por uma agenda única e confiável. Sucesso é zero sobreposição de horário na mesma sala, mesmo sob clique simultâneo de dois usuários.

## Positioning

Ferramenta interna, não um produto competindo por mercado: o diferencial é a garantia de conflito zero resolvida no banco (constraint de exclusão, não checagem na aplicação), o que uma planilha ou calendário genérico não oferece.

## Operating Context

Uso durante o expediente, em desktop e mobile: usuário abre a agenda do dia ou da semana de uma sala, escolhe um horário livre, reserva e confere depois em "minhas reservas"; admin cadastra salas antes de qualquer reserva existir.

## Capabilities and Constraints

- Admin: cadastra sala (nome, capacidade). Sem edição/remoção definida pelo BRIEF — tratar como decisão aberta se aparecer em tarefa futura.
- Usuário: vê agenda (dia e semana) por sala, reserva horário livre, cancela a própria reserva, vê suas reservas.
- Conflito de reserva garantido no banco (exclusion constraint, ADR 0001), não só na aplicação.
- Confirmação da reserva é automática (ADR 0002); autenticação por e-mail/senha com papéis (ADR 0003).
- Fora do escopo: recorrência, notificações, tempo real, auditoria (explícito no BRIEF).
- Single-tenant: um único inventário de salas e conjunto de usuários, sem isolamento por organização.

## Brand Commitments

Nome genérico "Reservas", sem marca real a preservar; sem voz ou identidade visual prévia além do scaffold atual.

## Evidence on Hand

Nenhum conteúdo real, dado, demo ou depoimento fornecido. BRIEF (`docs/BRIEF.md`) e ADRs (`docs/adr/`) são a única fonte de verdade do domínio.

## Product Principles

- Conflito de reserva é garantia de banco, nunca só de interface.
- Fluxo curto: sem aprovação, sem estados intermediários de reserva.
- Nada fora do BRIEF: sem recorrência, notificação, tempo real ou auditoria nesta fase.
- Datas sempre em UTC internamente; conversão só na UI.

## Accessibility & Inclusion

Nenhum padrão específico exigido pelo BRIEF; seguir práticas básicas de acessibilidade (contraste, foco, alvo de toque) como piso, sem requisito formal (ex.: WCAG) registrado.

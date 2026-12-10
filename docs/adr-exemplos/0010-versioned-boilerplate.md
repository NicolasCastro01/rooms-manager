# 0010 - Boilerplate versionado antes do agente
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
Gastar a gravação configurando ferramentas desperdiça tempo e tokens.
## Decisão
Stack, lint, testes, CI, hooks e kit do agente ficam prontos e versionados (setup-github cria 3 commits) antes de o agente começar.
## Alternativas
- O agente configura tudo: lento e variável.
## Consequências / trade-offs
- Ganho: o agente começa direto no domínio. Custo: o boilerplate precisa de manutenção e versões podem envelhecer.

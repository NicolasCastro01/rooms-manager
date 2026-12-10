---
name: adr
description: Use ao registrar uma decisão técnica ou de produto que teve alternativa real. Não crie ADR sem alternativa.
---

# ADR

Arquivo: `docs/adr/NNNN-slug.md`. Máximo 15 linhas. Atualize o índice `docs/adr/README.md`.

```
# NNNN - Título
- Status: aceita
- Data: AAAA-MM-DD
- Decisor: nome | agente (default)
## Contexto
Uma ou duas linhas.
## Decisão
O que foi escolhido.
## Alternativas
- Opção A: por que não.
## Consequências / trade-offs
- Ganho e custo.
```

Regras: só com alternativa real; ADRs são restrição para o código; mudar requisito de teste exige novo ADR que substitui o anterior (status "substituída por NNNN").

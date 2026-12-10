# 0005 - Código sem comentário validado
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
Comentários envelhecem e escondem nomes ruins; o porquê de decisões se perde no código.
## Decisão
Zero comentários em src e tests, validado por `check-no-comments.sh` e `noInlineConfig` no ESLint. O porquê vai para ADR.
## Alternativas
- Comentários livres: divergem do código.
- Só JSDoc em API pública: abre exceção difícil de policiar.
## Consequências / trade-offs
- Ganho: nomes melhores e decisões rastreáveis. Custo: o grep tem falso positivo (ex.: `//` dentro de string).

# 0012 - Um commit por fatia vertical
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
Poucas fatias e poucos ciclos cabem em 3 horas; o hook roda verify em cada commit.
## Decisão
Cada fatia vertical (domínio até UI) vira uma branch, um commit e um PR com squash.
## Alternativas
- Vários commits por fatia: histórico detalhado, mas hook e CI mais lentos.
- Fatias horizontais: nada utilizável até o fim.
## Consequências / trade-offs
- Ganho: histórico legível e entregas utilizáveis. Custo: commits maiores e revisão mais pesada.

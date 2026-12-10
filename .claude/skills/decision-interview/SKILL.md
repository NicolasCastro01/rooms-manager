---
name: decision-interview
description: Use quando o BRIEF já descreve o sistema e faltam decisões técnicas e de produto. Só o agente principal conduz; subagentes não perguntam.
---

# Entrevista de decisões

1. Leia só `docs/BRIEF.md` e `references/menu.md`. Não leia mais nada.
2. Marque o que o BRIEF já define e pule essas decisões.
3. Faça no máximo 4 perguntas, em uma única rodada, escolhendo as de maior impacto entre: concorrência, banco, confirmação, autenticação.
4. Formato de cada pergunta: uma linha de contexto; 2 a 4 opções com ganho e perda; a recomendada primeiro, com "(Recomendada)" e o motivo.
5. Demais decisões do menu: adote a recomendada, todas em um único ADR "Decisões padrão" com os trade-offs.
6. Sem resposta do usuário: adote a recomendada e marque "Decidido por: agente (default)".
7. Grave um ADR por pergunta respondida (skill `adr`) mais o ADR "Decisões padrão", atualize `docs/adr/README.md`, faça um único commit `docs(adr): registra decisões iniciais`.
8. Responda só com a tabela: n, decisão, escolha.
9. Segunda rodada só se uma resposta invalidar outra.

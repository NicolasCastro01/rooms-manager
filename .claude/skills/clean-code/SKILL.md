---
name: clean-code
description: Use sempre que for escrever ou alterar código em src ou tests.
---

# Clean code

- Camadas: domain (entidades, VOs, erros, ports), application (um caso de uso por classe com `execute`), infrastructure, app, main. Dependência para dentro.
- SOLID de verdade: uma razão para mudar, dependa de interfaces (ports), injete no composition root.
- Nomes que explicam intenção; funções pequenas (aviso acima de 20 linhas); no máximo 3 parâmetros.
- Early return, sem `else` após return, sem número mágico (constante nomeada), sem `any`, sem `console`.
- Erros de domínio específicos (uma classe por erro), nunca `Error` genérico.
- Imutabilidade: `readonly`, sem mutar argumentos.
- Sem código morto nem abstração sem uso.
- Zero comentários (`//`, `/* */`, JSDoc, `@ts-ignore`, `eslint-disable`). O porquê vai para ADR.
- Datas em UTC.
- TDD: teste primeiro, visto falhando; unitário com fake em memória; repositório e concorrência em PostgreSQL real.

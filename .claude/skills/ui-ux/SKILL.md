---
name: ui-ux
description: Use ao criar ou alterar qualquer tela, componente ou texto de interface.
---

# UI/UX

- Estados obrigatórios: skeleton (carregando), vazio com ação, erro com retry, dados.
- Acessibilidade: label em todo campo, foco visível, navegação por teclado, aria onde o HTML nativo não basta, contraste AA, status nunca só por cor (texto ou ícone junto).
- Mobile first: desenhe em 390px e confira em 1280px. Alvos de toque de pelo menos 44px (`min-h-touch`, `min-w-touch`).
- Microcopy direta: verbo no botão, erro diz o que fazer.
- Tokens: use só classes semânticas do Tailwind (`bg-primary`, `text-muted-foreground`). `DESIGN.md` é a fonte; `src/app/tokens.css` o espelha. Mudou um, mude o outro.
- Design com Impeccable: apenas `/impeccable init`, `shape` e `critique`.

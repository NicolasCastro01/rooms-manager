# DESIGN.md

Fonte das decisões visuais duráveis do produto "Reservas". `src/app/tokens.css` espelha os tokens abaixo; mudou um, mude o outro (regra da skill `ui-ux`).

## Modo

Operate. Quem usa está no expediente, quer completar uma tarefa curta (entrar, reservar um horário, cancelar) e voltar ao trabalho. Nada de persuasão: escaneabilidade, consistência e previsibilidade vêm antes de qualquer ambição visual.

## Mundo herdado

O scaffold já definia uma paleta neutra morna com um acento azul e escala de raio; esta fatia herda e nomeia esse mundo em vez de inventar um novo, como pede Operate.

- Superfície: `--color-background` (quase branco morno) com cartões em `--color-surface`, bordas em `--color-border`.
- Texto: `--color-foreground` para texto principal, `--color-muted-foreground` para apoio; nunca cinza puro sobre cor.
- Acento único: `--color-primary` (azul) para a ação primária e foco; sem segunda cor de marca.
- Estado: `--color-danger` (erro/conflito), `--color-success` (confirmação), `--color-warning` (aviso), aplicados sempre com texto/ícone, nunca só cor.
- Tipografia: pilha de sistema (sem fonte de display própria; Operate não pede uma).
- Raio: `--radius-md` em cartões e campos, `--radius-sm` em controles pequenos.
- Alvo de toque: `--touch-target` (44px) em todo elemento clicável.

Nenhum token novo foi necessário para esta fatia; os existentes em `src/app/tokens.css` cobrem os componentes abaixo.

## Componentes

- **Campo de formulário**: label visível acima do input, input com borda `--color-border`, foco com anel `--color-ring`, mensagem de erro abaixo em `--color-danger` com texto (não só cor).
- **Botão primário**: fundo `--color-primary`, texto `--color-primary-foreground`, altura mínima `--touch-target`, estado `disabled` com opacidade reduzida e `cursor-not-allowed`, estado de carregamento troca o rótulo por "Entrando..." / "Reservando...".
- **Alerta inline**: cartão com borda e fundo tingidos pela cor de estado (`--color-danger`/`--color-success`), ícone de texto (`Erro:`/`Sucesso:`) mais mensagem; usado para conflito de horário e confirmação de reserva.
- **Cartão de sala**: nome da sala, capacidade (informativa) e o formulário de horário dentro do mesmo cartão `--color-surface`.

## Telas desta fatia

### Login (`/login`)

- Campos: e-mail, senha. Ação primária "Entrar".
- Estados: formulário pronto; enviando (botão desabilitado); erro de credencial inválida (alerta inline, foco permanece no formulário); sucesso redireciona para `/reservar`.
- Teclado: ordem de tabulação e-mail -> senha -> entrar; Enter submete.

### Reservar (`/reservar`, autenticado)

- Mostra a sala de seed com campos de início e fim (data e hora, convertidos de UTC para o fuso do navegador só na exibição/entrada).
- Ação primária "Reservar horário".
- Estados: formulário pronto; enviando; sucesso (alerta `--color-success` "Reserva confirmada" com o intervalo); conflito (alerta `--color-danger` "Esse horário já está reservado nesta sala. Escolha outro intervalo."); validação local de `fim > início` antes de enviar, com a mesma mensagem reaproveitada do domínio quando o servidor rejeitar.
- Sem estado vazio/skeleton nesta fatia: há sempre exatamente uma sala de seed; listagem e carregamento assíncrono de salas entram na fatia 02/03.

## Acessibilidade

- Todo input tem `<label htmlFor>` associado; nenhum placeholder substitui label.
- Foco visível herdado de `globals.css` (`outline-ring`), preservado em todos os controles novos.
- Mensagens de erro são texto lido por leitor de tela (não só borda vermelha), associadas ao campo quando a validação é local.
- Alvo de toque mínimo de 44px em botões e inputs, verificado em 390px.

## Fora do escopo desta fatia

Cadastro de sala, listagem de múltiplas salas, agenda em grade (dia/semana) e cancelamento são DESIGN de fatias 02-04; herdam este mesmo mundo visual sem reabrir a escolha de paleta ou tipografia.

## Proveniência

Gerado via `/impeccable shape`, sem sessão interativa disponível (agente implementer não faz perguntas ao usuário): decisões inferidas de `PRODUCT.md`, `docs/adr/0001-0004` e `docs/tasks/01-nucleo-reserva-sem-conflito.md`. Mundo visual herdado do scaffold existente (`src/app/tokens.css`), não um mundo novo: nenhuma rodada de concept-seed, comp ou finish-reviewer foi executada, por estar fora da autorização da skill `impeccable` neste projeto (regra 10 do `AGENTS.md`: apenas `init`, `shape` e `critique`).

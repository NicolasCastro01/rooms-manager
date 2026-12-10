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

- **Campo de formulário**: label visível acima do input, input com borda `--color-border` e padding `px-3 py-2`, foco com anel `--color-ring`, mensagem de erro abaixo em `--color-danger` com texto (não só cor), texto de ajuda opcional abaixo do input em `--color-muted-foreground` associado via `aria-describedby` (usado na capacidade da sala).
- **Botão primário**: fundo `--color-primary`, texto `--color-primary-foreground`, altura mínima `--touch-target`, estado `disabled` com opacidade reduzida e `cursor-not-allowed`, estado de carregamento troca o rótulo por "Entrando..." / "Reservando..." / "Cadastrando..." e soma um indicador giratório (`aria-hidden`, o rótulo já comunica o estado a leitor de tela) ao lado do texto, para ficar visível também em rede lenta.
- **Alerta inline**: cartão com borda e fundo tingidos pela cor de estado (`--color-danger`/`--color-success`), ícone de texto (`Erro:`/`Sucesso:`) mais mensagem; usado para conflito de horário e confirmação de reserva.
- **Cartão de sala**: nome da sala, capacidade (informativa) e o formulário de horário dentro do mesmo cartão `--color-surface`.
- **Botão destrutivo**: borda e texto `--color-danger`, fundo `--color-surface` (sem preenchimento sólido, para não competir com o botão primário), altura mínima `--touch-target`, estado `disabled` com opacidade reduzida e rótulo "Cancelando...". Usado para a ação de cancelar reserva.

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

### Cadastro de salas (`/admin/salas`, admin)

- Formulário de cadastro (nome, capacidade) seguido da lista de salas já cadastradas, ambos dentro do mesmo `<main>`; reaproveita o cartão de sala da tela Reservar para cada item da lista.
- Ação primária "Cadastrar sala".
- Estados: formulário pronto; enviando ("Cadastrando..."); sucesso (alerta `--color-success` "Sala cadastrada", formulário limpo, lista atualizada); erro de validação (alerta `--color-danger` com a mensagem do domínio: nome vazio ou capacidade inválida); lista vazia mostra "Nenhuma sala cadastrada ainda." (mesma microcopy da tela Reservar sem sala).
- Acesso: sem sessão redireciona para `/login`; sessão com papel `usuario` redireciona para `/reservar` sem expor o formulário (bloqueio por papel, ADR 0003).
- Capacidade usa `type="number" min="1" step="1"`, validação de domínio é a fonte da verdade (o atributo HTML é só um atalho de teclado/scroll, não substitui a mensagem de erro do servidor); texto de ajuda "Numero de pessoas." abaixo do campo.

## Acessibilidade

- Todo input tem `<label htmlFor>` associado; nenhum placeholder substitui label.
- Foco visível herdado de `globals.css` (`outline-ring`), preservado em todos os controles novos.
- Mensagens de erro são texto lido por leitor de tela (não só borda vermelha), associadas ao campo quando a validação é local.
- Alvo de toque mínimo de 44px em botões e inputs, verificado em 390px.

### Agenda (`/agenda`, autenticado)

- Mostra a sala de seed com um campo de data e um seletor Dia/Semana; a janela do dia ou da semana é calculada em UTC a partir da meia-noite local do dia escolhido, convertida só na UI (ADR 0004).
- Visão Dia: lista de 24 células de hora (`HH:00 - HH:00`); célula livre é um botão "Reservar", célula ocupada é texto estático (`--color-surface-muted`), focável via teclado (`tabIndex`) e com `aria-label` descrevendo o horário ocupado, sem virar ação clicável; reservar usa o mesmo caso de uso `CriarReserva` da tela Reservar, via `/api/reservas`.
- Visão Semana: sete colunas (uma por dia, segunda a domingo), cada uma com a data e a lista de reservas ativas daquele dia (`HH:MM - HH:MM`) ou "Sem reservas"; o cabeçalho da coluna é um botão "ver esse dia" que troca para a visão Dia nessa data (ação da coluna vazia, não só texto).
- Estados: carregando ("Carregando agenda..."); erro ao buscar a agenda (alerta `--color-danger` com botão "Tentar de novo", refaz a busca); dados (grade de hora ou de semana); sucesso ao reservar reaproveita o alerta `--color-success` "Reserva confirmada" da tela Reservar; sem sala cadastrada reaproveita a mesma microcopy "Nenhuma sala cadastrada ainda.".
- Acesso: qualquer sessão autenticada (mesmo nível da tela Reservar); sem sessão redireciona para `/login`.
- Teclado/toque: campo de data e botões Dia/Semana com `aria-pressed`, agrupados visualmente num `role="group"` com borda e fundo `--color-surface-muted` compartilhados (estilo de controle segmentado); cada célula de hora livre é um `<button>` de 44px; coluna de dia vazia tem uma ação (ver o dia), não só um rótulo.

### Minhas reservas (`/minhas-reservas`, autenticado)

- Lista as próprias reservas ativas (não canceladas) do usuário, cada item num cartão `--color-surface` com nome da sala, data e intervalo de horário (convertidos de UTC para o fuso do navegador só na exibição) e o botão destrutivo "Cancelar".
- Estados: lista vazia mostra "Você ainda não tem reservas." (mesmo padrão de microcopy das demais listas vazias); item em cancelamento desabilita o próprio botão ("Cancelando...") sem bloquear os demais itens; sucesso reaproveita o alerta `--color-success` ("Reserva cancelada.") e a lista é atualizada a partir do servidor; erro ao cancelar reserva de outro usuário ou falha de rede reaproveita o alerta `--color-danger`, com a mesma distinção de mensagem de conflito/rede usada em Reservar e Agenda.
- Sem confirmação extra antes de cancelar: ADR 0004 já define cancelamento livre, sem antecedência mínima nem etapa adicional, coerente com o modo Operate (tarefa curta, sem fricção).
- Acesso: sem sessão redireciona para `/login`; qualquer papel autenticado vê apenas as próprias reservas, nunca as de outro usuário (ADR 0003).
- Teclado/toque: cada botão "Cancelar" tem 44px de altura mínima; lista em coluna única em 390px, cartão com cabeçalho e botão lado a lado a partir do breakpoint `sm`.

## Fora do escopo desta fatia

Nenhum item pendente: as quatro fatias do MVP (núcleo de reserva, salas/agenda, autenticação/UX e cancelamento) estão cobertas por este documento.

## Proveniência

Gerado via `/impeccable shape`, sem sessão interativa disponível (agente implementer não faz perguntas ao usuário): decisões inferidas de `PRODUCT.md`, `docs/adr/0001-0004` e `docs/tasks/01-nucleo-reserva-sem-conflito.md`. Mundo visual herdado do scaffold existente (`src/app/tokens.css`), não um mundo novo: nenhuma rodada de concept-seed, comp ou finish-reviewer foi executada, por estar fora da autorização da skill `impeccable` neste projeto (regra 10 do `AGENTS.md`: apenas `init`, `shape` e `critique`).

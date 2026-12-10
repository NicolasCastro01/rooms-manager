import type { JanelaAgenda } from '@/domain/agenda/janela-agenda';

export type ReservaResumo = Readonly<{ id: string; inicio: string; fim: string }>;

export async function buscarReservas(salaId: string, janela: JanelaAgenda): Promise<ReservaResumo[]> {
  const parametros = new URLSearchParams({
    salaId,
    inicio: janela.inicio.toISOString(),
    fim: janela.fim.toISOString(),
  });
  const resposta = await fetch(`/api/agenda?${parametros.toString()}`);
  if (!resposta.ok) {
    throw new Error('falha ao buscar a agenda');
  }
  return (await resposta.json()) as ReservaResumo[];
}

const HTTP_CONFLITO = 409;
const MENSAGEM_CONFLITO_PADRAO = 'Esse horario ja esta reservado nesta sala. Escolha outro intervalo.';
const MENSAGEM_ERRO_DE_REDE =
  'Nao foi possivel conectar ao servidor. Verifique sua conexao e tente novamente.';

export type ResultadoDeReserva =
  | Readonly<{ ok: true }>
  | Readonly<{ ok: false; conflito: boolean; error: string }>;

async function mensagemDeConflito(resposta: Response): Promise<string> {
  const corpo = (await resposta.json().catch(() => ({}))) as { error?: string };
  return corpo.error ?? MENSAGEM_CONFLITO_PADRAO;
}

export async function reservarHorario(
  salaId: string,
  inicio: Date,
  fim: Date,
): Promise<ResultadoDeReserva> {
  try {
    const resposta = await fetch('/api/reservas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ salaId, inicio: inicio.toISOString(), fim: fim.toISOString() }),
    });
    if (resposta.ok) {
      return { ok: true };
    }
    if (resposta.status === HTTP_CONFLITO) {
      return { ok: false, conflito: true, error: await mensagemDeConflito(resposta) };
    }
    return { ok: false, conflito: false, error: MENSAGEM_ERRO_DE_REDE };
  } catch {
    return { ok: false, conflito: false, error: MENSAGEM_ERRO_DE_REDE };
  }
}

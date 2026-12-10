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

export async function reservarHorario(
  salaId: string,
  inicio: Date,
  fim: Date,
): Promise<{ ok: boolean; error?: string }> {
  const resposta = await fetch('/api/reservas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ salaId, inicio: inicio.toISOString(), fim: fim.toISOString() }),
  });
  const corpo = (await resposta.json()) as { error?: string };
  return { ok: resposta.ok, error: corpo.error };
}

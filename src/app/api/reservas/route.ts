import { NextResponse } from 'next/server';
import { lerSessaoAtual } from '@/app/sessao';
import { ConflitoDeReservaError, IntervaloInvalidoError } from '@/domain/reserva/erros';
import type { Reserva } from '@/domain/reserva/reserva';
import type { Sessao } from '@/domain/usuario/sessao';
import { criarReserva } from '@/main/composition-root';

export const dynamic = 'force-dynamic';

type CorpoReserva = Readonly<{ salaId?: unknown; inicio?: unknown; fim?: unknown }>;

function dadosValidos(corpo: CorpoReserva): corpo is { salaId: string; inicio: string; fim: string } {
  return (
    typeof corpo.salaId === 'string' &&
    typeof corpo.inicio === 'string' &&
    typeof corpo.fim === 'string'
  );
}

function respostaDeErro(erro: unknown): Response {
  if (erro instanceof IntervaloInvalidoError) {
    return NextResponse.json({ error: 'o fim deve ser depois do inicio' }, { status: 400 });
  }
  if (erro instanceof ConflitoDeReservaError) {
    return NextResponse.json(
      { error: 'Esse horario ja esta reservado nesta sala. Escolha outro intervalo.' },
      { status: 409 },
    );
  }
  throw erro;
}

function respostaDeReserva(reserva: Reserva): Response {
  return NextResponse.json(
    { id: reserva.id, inicio: reserva.intervalo.inicio, fim: reserva.intervalo.fim },
    { status: 201 },
  );
}

async function processarReserva(
  sessao: Sessao,
  corpo: { salaId: string; inicio: string; fim: string },
): Promise<Response> {
  try {
    const reserva = await criarReserva({
      salaId: corpo.salaId,
      usuarioId: sessao.usuarioId,
      inicio: new Date(corpo.inicio),
      fim: new Date(corpo.fim),
    });
    return respostaDeReserva(reserva);
  } catch (erro) {
    return respostaDeErro(erro);
  }
}

export async function POST(request: Request): Promise<Response> {
  const sessao = await lerSessaoAtual();
  if (!sessao) {
    return NextResponse.json({ error: 'sessao invalida' }, { status: 401 });
  }

  const corpo = (await request.json()) as CorpoReserva;
  if (!dadosValidos(corpo)) {
    return NextResponse.json({ error: 'sala, inicio e fim sao obrigatorios' }, { status: 400 });
  }

  return processarReserva(sessao, corpo);
}

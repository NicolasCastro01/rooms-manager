import { NextResponse } from 'next/server';
import { lerSessaoAtual } from '@/app/sessao';
import type { Reserva } from '@/domain/reserva/reserva';
import { listarReservasDaSala } from '@/main/composition-root';

export const dynamic = 'force-dynamic';

type ResumoDeReserva = Readonly<{ id: string; inicio: string; fim: string }>;

type ParametrosDeAgenda = Readonly<{ salaId: string; inicio: Date; fim: Date }>;

function paraResumo(reserva: Reserva): ResumoDeReserva {
  return {
    id: reserva.id,
    inicio: reserva.intervalo.inicio.toISOString(),
    fim: reserva.intervalo.fim.toISOString(),
  };
}

function lerParametros(url: URL): ParametrosDeAgenda | null {
  const salaId = url.searchParams.get('salaId');
  const inicio = url.searchParams.get('inicio');
  const fim = url.searchParams.get('fim');
  if (!salaId || !inicio || !fim) {
    return null;
  }
  const inicioData = new Date(inicio);
  const fimData = new Date(fim);
  if (Number.isNaN(inicioData.getTime()) || Number.isNaN(fimData.getTime())) {
    return null;
  }
  return { salaId, inicio: inicioData, fim: fimData };
}

export async function GET(request: Request): Promise<Response> {
  const sessao = await lerSessaoAtual();
  if (!sessao) {
    return NextResponse.json({ error: 'sessao invalida' }, { status: 401 });
  }

  const parametros = lerParametros(new URL(request.url));
  if (!parametros) {
    return NextResponse.json({ error: 'salaId, inicio e fim sao obrigatorios' }, { status: 400 });
  }

  const reservas = await listarReservasDaSala(parametros.salaId, {
    inicio: parametros.inicio,
    fim: parametros.fim,
  });
  return NextResponse.json(reservas.map(paraResumo));
}

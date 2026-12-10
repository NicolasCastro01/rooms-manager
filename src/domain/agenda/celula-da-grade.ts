import type { JanelaAgenda } from './janela-agenda';

export type IntervaloDeTempo = Readonly<{ inicio: Date; fim: Date }>;

export type ItemComIntervalo = Readonly<{ id: string; intervalo: IntervaloDeTempo }>;

export type CelulaDaGrade = Readonly<{
  reservaId: string;
  inicioEmMinutos: number;
  fimEmMinutos: number;
}>;

const MS_POR_MINUTO = 60_000;

export function mapearReservaParaCelula(
  item: ItemComIntervalo,
  dia: JanelaAgenda,
): CelulaDaGrade | null {
  const inicioEmMs = Math.max(item.intervalo.inicio.getTime(), dia.inicio.getTime());
  const fimEmMs = Math.min(item.intervalo.fim.getTime(), dia.fim.getTime());
  if (fimEmMs <= inicioEmMs) {
    return null;
  }
  return {
    reservaId: item.id,
    inicioEmMinutos: (inicioEmMs - dia.inicio.getTime()) / MS_POR_MINUTO,
    fimEmMinutos: (fimEmMs - dia.inicio.getTime()) / MS_POR_MINUTO,
  };
}

import { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import type { Reserva } from '@/domain/reserva/reserva';

export type LinhaReserva = Readonly<{
  id: string;
  room_id: string;
  user_id: string;
  inicio: Date;
  fim: Date;
  canceled_at: Date | null;
  created_at: Date;
}>;

export function mapearLinhaParaReserva(linha: LinhaReserva): Reserva {
  return {
    id: linha.id,
    salaId: linha.room_id,
    usuarioId: linha.user_id,
    intervalo: new IntervaloReserva(linha.inicio, linha.fim),
    canceladaEm: linha.canceled_at,
    criadaEm: linha.created_at,
  };
}

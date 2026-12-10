import type { IntervaloReserva } from './intervalo-reserva';

export type Reserva = Readonly<{
  id: string;
  salaId: string;
  usuarioId: string;
  intervalo: IntervaloReserva;
  canceladaEm: Date | null;
  criadaEm: Date;
}>;

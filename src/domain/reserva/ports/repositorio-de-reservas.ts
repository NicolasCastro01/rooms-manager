import type { IntervaloReserva } from '../intervalo-reserva';
import type { Reserva } from '../reserva';

export type DadosNovaReserva = Readonly<{
  salaId: string;
  usuarioId: string;
  intervalo: IntervaloReserva;
}>;

export interface RepositorioDeReservas {
  criar(dados: DadosNovaReserva): Promise<Reserva>;
}

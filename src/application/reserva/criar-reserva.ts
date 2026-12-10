import { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import type { RepositorioDeReservas } from '@/domain/reserva/ports/repositorio-de-reservas';
import type { Reserva } from '@/domain/reserva/reserva';

export type EntradaCriarReserva = Readonly<{
  salaId: string;
  usuarioId: string;
  inicio: Date;
  fim: Date;
}>;

export class CriarReserva {
  constructor(private readonly repositorio: RepositorioDeReservas) {}

  async execute(entrada: EntradaCriarReserva): Promise<Reserva> {
    const intervalo = new IntervaloReserva(entrada.inicio, entrada.fim);
    return this.repositorio.criar({
      salaId: entrada.salaId,
      usuarioId: entrada.usuarioId,
      intervalo,
    });
  }
}

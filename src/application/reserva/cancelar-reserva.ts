import type { RepositorioDeReservas } from '@/domain/reserva/ports/repositorio-de-reservas';
import type { Reserva } from '@/domain/reserva/reserva';
import { PermissaoNegadaError } from '@/domain/usuario/erros';

export type EntradaCancelarReserva = Readonly<{
  reservaId: string;
  usuarioId: string;
}>;

export class CancelarReserva {
  constructor(private readonly repositorio: RepositorioDeReservas) {}

  async execute(entrada: EntradaCancelarReserva): Promise<Reserva> {
    const reserva = await this.repositorio.buscarPorId(entrada.reservaId);
    if (!reserva || reserva.usuarioId !== entrada.usuarioId) {
      throw new PermissaoNegadaError();
    }
    return this.repositorio.cancelar(entrada.reservaId);
  }
}

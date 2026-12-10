import type { RepositorioDeReservas } from '@/domain/reserva/ports/repositorio-de-reservas';
import type { Reserva } from '@/domain/reserva/reserva';

export class ListarMinhasReservas {
  constructor(private readonly repositorio: RepositorioDeReservas) {}

  async execute(usuarioId: string): Promise<Reserva[]> {
    return this.repositorio.listarPorUsuario(usuarioId);
  }
}

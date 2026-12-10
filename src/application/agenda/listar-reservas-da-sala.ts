import type { JanelaAgenda } from '@/domain/agenda/janela-agenda';
import type { RepositorioDeAgenda } from '@/domain/agenda/ports/repositorio-de-agenda';
import type { Reserva } from '@/domain/reserva/reserva';

export type EntradaListarReservasDaSala = Readonly<{
  salaId: string;
  janela: JanelaAgenda;
}>;

export class ListarReservasDaSala {
  constructor(private readonly repositorio: RepositorioDeAgenda) {}

  async execute(entrada: EntradaListarReservasDaSala): Promise<Reserva[]> {
    return this.repositorio.listarPorSalaEIntervalo(entrada.salaId, entrada.janela);
  }
}

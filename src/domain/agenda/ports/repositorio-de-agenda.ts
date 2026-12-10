import type { Reserva } from '@/domain/reserva/reserva';
import type { JanelaAgenda } from '../janela-agenda';

export interface RepositorioDeAgenda {
  listarPorSalaEIntervalo(salaId: string, janela: JanelaAgenda): Promise<Reserva[]>;
}

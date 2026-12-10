import type { PrismaClient } from '@prisma/client';
import type { JanelaAgenda } from '@/domain/agenda/janela-agenda';
import type { RepositorioDeAgenda } from '@/domain/agenda/ports/repositorio-de-agenda';
import type { Reserva } from '@/domain/reserva/reserva';
import {
  mapearLinhaParaReserva,
  type LinhaReserva,
} from '@/infrastructure/reserva/mapear-linha-reserva';

export class RepositorioDeAgendaPrisma implements RepositorioDeAgenda {
  constructor(private readonly prisma: PrismaClient) {}

  async listarPorSalaEIntervalo(salaId: string, janela: JanelaAgenda): Promise<Reserva[]> {
    const linhas = await this.prisma.$queryRaw<LinhaReserva[]>`
      SELECT id, room_id, user_id, lower(during) AS inicio, upper(during) AS fim, canceled_at, created_at
      FROM bookings
      WHERE room_id = ${salaId}
        AND canceled_at IS NULL
        AND during && tstzrange(${janela.inicio}, ${janela.fim}, '[)')
      ORDER BY lower(during) ASC
    `;
    return linhas.map(mapearLinhaParaReserva);
  }
}

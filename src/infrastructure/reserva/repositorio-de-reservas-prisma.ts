import { randomUUID } from 'node:crypto';
import { Prisma, type PrismaClient } from '@prisma/client';
import { ConflitoDeReservaError } from '@/domain/reserva/erros';
import type {
  DadosNovaReserva,
  RepositorioDeReservas,
} from '@/domain/reserva/ports/repositorio-de-reservas';
import type { Reserva } from '@/domain/reserva/reserva';
import { mapearLinhaParaReserva, type LinhaReserva } from './mapear-linha-reserva';

const CODIGO_SQLSTATE_EXCLUSION_VIOLATION = '23P01';

export class RepositorioDeReservasPrisma implements RepositorioDeReservas {
  constructor(private readonly prisma: PrismaClient) {}

  async criar(dados: DadosNovaReserva): Promise<Reserva> {
    const [linha] = await this.inserir(dados);
    if (!linha) {
      throw new Error('insercao de reserva nao retornou linha');
    }
    return mapearLinhaParaReserva(linha);
  }

  async listarPorUsuario(usuarioId: string): Promise<Reserva[]> {
    const linhas = await this.prisma.$queryRaw<LinhaReserva[]>`
      SELECT id, room_id, user_id, lower(during) AS inicio, upper(during) AS fim, canceled_at, created_at
      FROM bookings
      WHERE user_id = ${usuarioId} AND canceled_at IS NULL
      ORDER BY lower(during) ASC
    `;
    return linhas.map(mapearLinhaParaReserva);
  }

  async buscarPorId(id: string): Promise<Reserva | null> {
    const [linha] = await this.prisma.$queryRaw<LinhaReserva[]>`
      SELECT id, room_id, user_id, lower(during) AS inicio, upper(during) AS fim, canceled_at, created_at
      FROM bookings
      WHERE id = ${id}
    `;
    return linha ? mapearLinhaParaReserva(linha) : null;
  }

  async cancelar(id: string): Promise<Reserva> {
    const [linha] = await this.prisma.$queryRaw<LinhaReserva[]>`
      UPDATE bookings
      SET canceled_at = now()
      WHERE id = ${id}
      RETURNING id, room_id, user_id, lower(during) AS inicio, upper(during) AS fim, canceled_at, created_at
    `;
    if (!linha) {
      throw new Error('cancelamento nao retornou linha');
    }
    return mapearLinhaParaReserva(linha);
  }

  private async inserir(dados: DadosNovaReserva): Promise<LinhaReserva[]> {
    const id = randomUUID();
    try {
      return await this.prisma.$queryRaw<LinhaReserva[]>`
        INSERT INTO bookings (id, room_id, user_id, during)
        VALUES (${id}, ${dados.salaId}, ${dados.usuarioId}, tstzrange(${dados.intervalo.inicio}, ${dados.intervalo.fim}, '[)'))
        RETURNING id, room_id, user_id, lower(during) AS inicio, upper(during) AS fim, canceled_at, created_at
      `;
    } catch (erro) {
      if (this.eViolacaoDeExclusao(erro)) {
        throw new ConflitoDeReservaError();
      }
      throw erro;
    }
  }

  private eViolacaoDeExclusao(erro: unknown): boolean {
    return (
      erro instanceof Prisma.PrismaClientKnownRequestError &&
      erro.meta?.code === CODIGO_SQLSTATE_EXCLUSION_VIOLATION
    );
  }
}

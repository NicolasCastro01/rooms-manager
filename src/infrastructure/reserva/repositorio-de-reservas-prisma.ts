import { randomUUID } from 'node:crypto';
import { Prisma, type PrismaClient } from '@prisma/client';
import { ConflitoDeReservaError } from '@/domain/reserva/erros';
import { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import type {
  DadosNovaReserva,
  RepositorioDeReservas,
} from '@/domain/reserva/ports/repositorio-de-reservas';
import type { Reserva } from '@/domain/reserva/reserva';

const CODIGO_SQLSTATE_EXCLUSION_VIOLATION = '23P01';

type LinhaReserva = Readonly<{
  id: string;
  room_id: string;
  user_id: string;
  inicio: Date;
  fim: Date;
  canceled_at: Date | null;
  created_at: Date;
}>;

export class RepositorioDeReservasPrisma implements RepositorioDeReservas {
  constructor(private readonly prisma: PrismaClient) {}

  async criar(dados: DadosNovaReserva): Promise<Reserva> {
    const [linha] = await this.inserir(dados);
    if (!linha) {
      throw new Error('insercao de reserva nao retornou linha');
    }
    return this.paraReserva(linha);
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

  private paraReserva(linha: LinhaReserva): Reserva {
    return {
      id: linha.id,
      salaId: linha.room_id,
      usuarioId: linha.user_id,
      intervalo: new IntervaloReserva(linha.inicio, linha.fim),
      canceladaEm: linha.canceled_at,
      criadaEm: linha.created_at,
    };
  }
}

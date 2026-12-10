import { randomUUID } from 'node:crypto';
import { Prisma, type PrismaClient } from '@prisma/client';
import { CapacidadeDeSalaInvalidaError } from '@/domain/sala/erros';
import type { DadosNovaSala, RepositorioDeSalas } from '@/domain/sala/ports/repositorio-de-salas';
import type { Sala } from '@/domain/sala/sala';

const CODIGO_SQLSTATE_CHECK_VIOLATION = '23514';

type LinhaSala = Readonly<{ id: string; name: string; capacity: number }>;

export class RepositorioDeSalasPrisma implements RepositorioDeSalas {
  constructor(private readonly prisma: PrismaClient) {}

  async criar(dados: DadosNovaSala): Promise<Sala> {
    const [linha] = await this.inserir(dados);
    if (!linha) {
      throw new Error('insercao de sala nao retornou linha');
    }
    return { id: linha.id, nome: linha.name, capacidade: linha.capacity };
  }

  async listarTodas(): Promise<Sala[]> {
    const salas = await this.prisma.room.findMany({ orderBy: { createdAt: 'asc' } });
    return salas.map((sala) => ({ id: sala.id, nome: sala.name, capacidade: sala.capacity }));
  }

  private async inserir(dados: DadosNovaSala): Promise<LinhaSala[]> {
    const id = randomUUID();
    try {
      return await this.prisma.$queryRaw<LinhaSala[]>`
        INSERT INTO rooms (id, name, capacity)
        VALUES (${id}, ${dados.nome}, ${dados.capacidade})
        RETURNING id, name, capacity
      `;
    } catch (erro) {
      if (this.eViolacaoDeCheck(erro)) {
        throw new CapacidadeDeSalaInvalidaError();
      }
      throw erro;
    }
  }

  private eViolacaoDeCheck(erro: unknown): boolean {
    return (
      erro instanceof Prisma.PrismaClientKnownRequestError &&
      erro.meta?.code === CODIGO_SQLSTATE_CHECK_VIOLATION
    );
  }
}

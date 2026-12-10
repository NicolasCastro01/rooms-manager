import type { PrismaClient } from '@prisma/client';
import type { RepositorioDeSalas } from '@/domain/sala/ports/repositorio-de-salas';
import type { Sala } from '@/domain/sala/sala';

export class RepositorioDeSalasPrisma implements RepositorioDeSalas {
  constructor(private readonly prisma: PrismaClient) {}

  async listarTodas(): Promise<Sala[]> {
    const salas = await this.prisma.room.findMany({ orderBy: { createdAt: 'asc' } });
    return salas.map((sala) => ({ id: sala.id, nome: sala.name, capacidade: sala.capacity }));
  }
}

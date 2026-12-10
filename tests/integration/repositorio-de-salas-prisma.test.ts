import { PrismaClient } from '@prisma/client';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { CapacidadeDeSalaInvalidaError } from '@/domain/sala/erros';
import { RepositorioDeSalasPrisma } from '@/infrastructure/sala/repositorio-de-salas-prisma';

const prisma = new PrismaClient();
const repositorio = new RepositorioDeSalasPrisma(prisma);

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
});

afterAll(async () => {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.$disconnect();
});

describe('RepositorioDeSalasPrisma', () => {
  it('persiste a sala com capacidade maior que zero', async () => {
    const sala = await repositorio.criar({ nome: 'Sala A', capacidade: 4 });

    expect(sala).toEqual({ id: sala.id, nome: 'Sala A', capacidade: 4 });
  });

  it('a constraint do banco rejeita capacidade menor ou igual a zero', async () => {
    await expect(repositorio.criar({ nome: 'Sala invalida', capacidade: 0 })).rejects.toBeInstanceOf(
      CapacidadeDeSalaInvalidaError,
    );
  });

  it('listarTodas retorna as salas cadastradas em ordem de criacao', async () => {
    await repositorio.criar({ nome: 'Sala A', capacidade: 4 });
    await repositorio.criar({ nome: 'Sala B', capacidade: 2 });

    const salas = await repositorio.listarTodas();

    expect(salas.map((sala) => sala.nome)).toEqual(['Sala A', 'Sala B']);
  });
});

import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { ConflitoDeReservaError } from '@/domain/reserva/erros';
import { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import { RepositorioDeReservasPrisma } from '@/infrastructure/reserva/repositorio-de-reservas-prisma';

const prisma = new PrismaClient();
const repositorio = new RepositorioDeReservasPrisma(prisma);

let salaId: string;
let usuarioId: string;
let outroUsuarioId: string;

const criarUsuarioDeTeste = async (): Promise<string> => {
  const usuario = await prisma.user.create({
    data: { email: `usuario-${randomUUID()}@exemplo.com`, passwordHash: 'hash', role: 'usuario' },
  });
  return usuario.id;
};

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();

  const sala = await prisma.room.create({ data: { name: 'Sala A', capacity: 4 } });
  salaId = sala.id;
  usuarioId = await criarUsuarioDeTeste();
  outroUsuarioId = await criarUsuarioDeTeste();
});

afterAll(async () => {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

describe('RepositorioDeReservasPrisma', () => {
  it('cria a reserva confirmada no ato', async () => {
    const reserva = await repositorio.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-05T10:00:00.000Z'),
        new Date('2026-01-05T11:00:00.000Z'),
      ),
    });

    expect(reserva.canceladaEm).toBeNull();
  });

  it('rejeita sobreposicao na mesma sala traduzindo a violacao em erro de dominio', async () => {
    await repositorio.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-05T10:00:00.000Z'),
        new Date('2026-01-05T11:00:00.000Z'),
      ),
    });

    await expect(
      repositorio.criar({
        salaId,
        usuarioId: outroUsuarioId,
        intervalo: new IntervaloReserva(
          new Date('2026-01-05T10:30:00.000Z'),
          new Date('2026-01-05T11:30:00.000Z'),
        ),
      }),
    ).rejects.toBeInstanceOf(ConflitoDeReservaError);
  });

  it('aceita reservas com bordas adjacentes na mesma sala', async () => {
    await repositorio.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-05T10:00:00.000Z'),
        new Date('2026-01-05T11:00:00.000Z'),
      ),
    });

    const reserva = await repositorio.criar({
      salaId,
      usuarioId: outroUsuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-05T11:00:00.000Z'),
        new Date('2026-01-05T12:00:00.000Z'),
      ),
    });

    expect(reserva.canceladaEm).toBeNull();
  });

  it('libera o horario quando a reserva ativa e cancelada', async () => {
    const reserva = await repositorio.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-05T10:00:00.000Z'),
        new Date('2026-01-05T11:00:00.000Z'),
      ),
    });
    await prisma.booking.update({ where: { id: reserva.id }, data: { canceledAt: new Date() } });

    const novaReserva = await repositorio.criar({
      salaId,
      usuarioId: outroUsuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-05T10:00:00.000Z'),
        new Date('2026-01-05T11:00:00.000Z'),
      ),
    });

    expect(novaReserva.canceladaEm).toBeNull();
  });

  it('cancelar preenche canceled_at da reserva', async () => {
    const reserva = await repositorio.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-06T10:00:00.000Z'),
        new Date('2026-01-06T11:00:00.000Z'),
      ),
    });

    const cancelada = await repositorio.cancelar(reserva.id);

    expect(cancelada.canceladaEm).not.toBeNull();
  });

  it('libera o horario para nova reserva depois de cancelar via repositorio', async () => {
    const reserva = await repositorio.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-06T14:00:00.000Z'),
        new Date('2026-01-06T15:00:00.000Z'),
      ),
    });
    await repositorio.cancelar(reserva.id);

    const novaReserva = await repositorio.criar({
      salaId,
      usuarioId: outroUsuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-01-06T14:00:00.000Z'),
        new Date('2026-01-06T15:00:00.000Z'),
      ),
    });

    expect(novaReserva.canceladaEm).toBeNull();
  });

  it('aceita exatamente uma de duas reservas concorrentes no mesmo intervalo e sala', async () => {
    const outroPrisma = new PrismaClient();
    const outroRepositorio = new RepositorioDeReservasPrisma(outroPrisma);
    const intervalo = new IntervaloReserva(
      new Date('2026-01-05T14:00:00.000Z'),
      new Date('2026-01-05T15:00:00.000Z'),
    );

    const resultados = await Promise.allSettled([
      repositorio.criar({ salaId, usuarioId, intervalo }),
      outroRepositorio.criar({ salaId, usuarioId: outroUsuarioId, intervalo }),
    ]);
    await outroPrisma.$disconnect();

    const aceitas = resultados.filter((resultado) => resultado.status === 'fulfilled');
    const rejeitadas = resultados.filter((resultado) => resultado.status === 'rejected');

    expect(aceitas).toHaveLength(1);
    expect(rejeitadas).toHaveLength(1);
    expect((rejeitadas[0] as PromiseRejectedResult).reason).toBeInstanceOf(ConflitoDeReservaError);
  });
});

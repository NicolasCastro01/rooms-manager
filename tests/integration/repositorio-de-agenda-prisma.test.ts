import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import { RepositorioDeAgendaPrisma } from '@/infrastructure/agenda/repositorio-de-agenda-prisma';
import { RepositorioDeReservasPrisma } from '@/infrastructure/reserva/repositorio-de-reservas-prisma';

const prisma = new PrismaClient();
const repositorioDeAgenda = new RepositorioDeAgendaPrisma(prisma);
const repositorioDeReservas = new RepositorioDeReservasPrisma(prisma);

const JANELA = {
  inicio: new Date('2026-03-10T00:00:00.000Z'),
  fim: new Date('2026-03-11T00:00:00.000Z'),
};

let salaId: string;
let outraSalaId: string;
let usuarioId: string;

beforeEach(async () => {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();

  const sala = await prisma.room.create({ data: { name: 'Sala A', capacity: 4 } });
  salaId = sala.id;
  const outraSala = await prisma.room.create({ data: { name: 'Sala B', capacity: 4 } });
  outraSalaId = outraSala.id;
  const usuario = await prisma.user.create({
    data: { email: `usuario-${randomUUID()}@exemplo.com`, passwordHash: 'hash', role: 'usuario' },
  });
  usuarioId = usuario.id;
});

afterAll(async () => {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

describe('RepositorioDeAgendaPrisma', () => {
  it('retorna apenas reservas nao canceladas da sala dentro da janela', async () => {
    const dentro = await repositorioDeReservas.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-03-10T10:00:00.000Z'),
        new Date('2026-03-10T11:00:00.000Z'),
      ),
    });
    const foraDaJanela = await repositorioDeReservas.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-03-12T10:00:00.000Z'),
        new Date('2026-03-12T11:00:00.000Z'),
      ),
    });
    const deOutraSala = await repositorioDeReservas.criar({
      salaId: outraSalaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-03-10T12:00:00.000Z'),
        new Date('2026-03-10T13:00:00.000Z'),
      ),
    });
    const cancelada = await repositorioDeReservas.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-03-10T14:00:00.000Z'),
        new Date('2026-03-10T15:00:00.000Z'),
      ),
    });
    await prisma.booking.update({ where: { id: cancelada.id }, data: { canceledAt: new Date() } });

    const reservas = await repositorioDeAgenda.listarPorSalaEIntervalo(salaId, JANELA);
    const ids = reservas.map((reserva) => reserva.id);

    expect(ids).toEqual([dentro.id]);
    expect(ids).not.toContain(foraDaJanela.id);
    expect(ids).not.toContain(deOutraSala.id);
    expect(ids).not.toContain(cancelada.id);
  });

  it('inclui reserva que cruza o limite da janela', async () => {
    const atravessando = await repositorioDeReservas.criar({
      salaId,
      usuarioId,
      intervalo: new IntervaloReserva(
        new Date('2026-03-10T23:00:00.000Z'),
        new Date('2026-03-11T01:00:00.000Z'),
      ),
    });

    const reservas = await repositorioDeAgenda.listarPorSalaEIntervalo(salaId, JANELA);

    expect(reservas.map((reserva) => reserva.id)).toEqual([atravessando.id]);
  });

  it('retorna lista vazia quando a sala nao tem reservas na janela', async () => {
    const reservas = await repositorioDeAgenda.listarPorSalaEIntervalo(salaId, JANELA);

    expect(reservas).toEqual([]);
  });
});

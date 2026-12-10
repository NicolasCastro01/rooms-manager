import { describe, expect, it } from 'vitest';
import { CriarReserva } from '@/application/reserva/criar-reserva';
import { ConflitoDeReservaError, IntervaloInvalidoError } from '@/domain/reserva/erros';
import type { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import type {
  DadosNovaReserva,
  RepositorioDeReservas,
} from '@/domain/reserva/ports/repositorio-de-reservas';
import type { Reserva } from '@/domain/reserva/reserva';

const SALA_ID = 'sala-1';
const USUARIO_ID = 'usuario-1';

class RepositorioDeReservasFake implements RepositorioDeReservas {
  private readonly reservas: Reserva[] = [];

  async criar(dados: DadosNovaReserva): Promise<Reserva> {
    if (this.sobrepoeReservaAtiva(dados.salaId, dados.intervalo)) {
      throw new ConflitoDeReservaError();
    }
    const reserva: Reserva = {
      id: `reserva-${this.reservas.length + 1}`,
      salaId: dados.salaId,
      usuarioId: dados.usuarioId,
      intervalo: dados.intervalo,
      canceladaEm: null,
      criadaEm: new Date(),
    };
    this.reservas.push(reserva);
    return reserva;
  }

  private sobrepoeReservaAtiva(salaId: string, intervalo: IntervaloReserva): boolean {
    return this.reservas.some(
      (reserva) =>
        reserva.salaId === salaId &&
        reserva.canceladaEm === null &&
        reserva.intervalo.inicio < intervalo.fim &&
        intervalo.inicio < reserva.intervalo.fim,
    );
  }

  async listarPorUsuario(usuarioId: string): Promise<Reserva[]> {
    return this.reservas.filter(
      (reserva) => reserva.usuarioId === usuarioId && reserva.canceladaEm === null,
    );
  }

  async buscarPorId(id: string): Promise<Reserva | null> {
    return this.reservas.find((reserva) => reserva.id === id) ?? null;
  }

  async cancelar(id: string): Promise<Reserva> {
    const indice = this.reservas.findIndex((reserva) => reserva.id === id);
    const reserva = this.reservas[indice];
    if (indice === -1 || !reserva) {
      throw new Error('reserva nao encontrada');
    }
    const cancelada: Reserva = { ...reserva, canceladaEm: new Date() };
    this.reservas[indice] = cancelada;
    return cancelada;
  }
}

describe('CriarReserva', () => {
  it('confirma a reserva no ato, sem estado intermediario', async () => {
    const criarReserva = new CriarReserva(new RepositorioDeReservasFake());

    const reserva = await criarReserva.execute({
      salaId: SALA_ID,
      usuarioId: USUARIO_ID,
      inicio: new Date('2026-01-05T10:00:00.000Z'),
      fim: new Date('2026-01-05T11:00:00.000Z'),
    });

    expect(reserva.canceladaEm).toBeNull();
  });

  it('rejeita fim menor ou igual ao inicio antes de tocar o repositorio', async () => {
    const criarReserva = new CriarReserva(new RepositorioDeReservasFake());

    await expect(
      criarReserva.execute({
        salaId: SALA_ID,
        usuarioId: USUARIO_ID,
        inicio: new Date('2026-01-05T11:00:00.000Z'),
        fim: new Date('2026-01-05T11:00:00.000Z'),
      }),
    ).rejects.toBeInstanceOf(IntervaloInvalidoError);
  });

  it('repositorio acusa sobreposicao na mesma sala', async () => {
    const criarReserva = new CriarReserva(new RepositorioDeReservasFake());
    await criarReserva.execute({
      salaId: SALA_ID,
      usuarioId: USUARIO_ID,
      inicio: new Date('2026-01-05T10:00:00.000Z'),
      fim: new Date('2026-01-05T11:00:00.000Z'),
    });

    await expect(
      criarReserva.execute({
        salaId: SALA_ID,
        usuarioId: 'usuario-2',
        inicio: new Date('2026-01-05T10:30:00.000Z'),
        fim: new Date('2026-01-05T11:30:00.000Z'),
      }),
    ).rejects.toBeInstanceOf(ConflitoDeReservaError);
  });

  it('aceita bordas adjacentes na mesma sala', async () => {
    const criarReserva = new CriarReserva(new RepositorioDeReservasFake());
    await criarReserva.execute({
      salaId: SALA_ID,
      usuarioId: USUARIO_ID,
      inicio: new Date('2026-01-05T10:00:00.000Z'),
      fim: new Date('2026-01-05T11:00:00.000Z'),
    });

    const reserva = await criarReserva.execute({
      salaId: SALA_ID,
      usuarioId: 'usuario-2',
      inicio: new Date('2026-01-05T11:00:00.000Z'),
      fim: new Date('2026-01-05T12:00:00.000Z'),
    });

    expect(reserva.canceladaEm).toBeNull();
  });
});

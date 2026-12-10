import { describe, expect, it } from 'vitest';
import { CancelarReserva } from '@/application/reserva/cancelar-reserva';
import { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import type {
  DadosNovaReserva,
  RepositorioDeReservas,
} from '@/domain/reserva/ports/repositorio-de-reservas';
import type { Reserva } from '@/domain/reserva/reserva';
import { PermissaoNegadaError } from '@/domain/usuario/erros';

const SALA_ID = 'sala-1';
const DONO_ID = 'usuario-dono';
const OUTRO_ID = 'usuario-outro';

class RepositorioDeReservasFake implements RepositorioDeReservas {
  private readonly reservas: Reserva[] = [];

  async criar(dados: DadosNovaReserva): Promise<Reserva> {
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

async function criarReservaDeTeste(
  repositorio: RepositorioDeReservasFake,
  usuarioId: string,
): Promise<Reserva> {
  return repositorio.criar({
    salaId: SALA_ID,
    usuarioId,
    intervalo: new IntervaloReserva(
      new Date('2026-03-10T10:00:00.000Z'),
      new Date('2026-03-10T11:00:00.000Z'),
    ),
  });
}

describe('CancelarReserva', () => {
  it('cancela a propria reserva preenchendo canceladaEm', async () => {
    const repositorio = new RepositorioDeReservasFake();
    const reserva = await criarReservaDeTeste(repositorio, DONO_ID);
    const cancelarReserva = new CancelarReserva(repositorio);

    const cancelada = await cancelarReserva.execute({
      reservaId: reserva.id,
      usuarioId: DONO_ID,
    });

    expect(cancelada.canceladaEm).not.toBeNull();
    expect(await repositorio.listarPorUsuario(DONO_ID)).toEqual([]);
  });

  it('bloqueia o cancelamento de reserva de outro usuario sem alterar nada', async () => {
    const repositorio = new RepositorioDeReservasFake();
    const reserva = await criarReservaDeTeste(repositorio, DONO_ID);
    const cancelarReserva = new CancelarReserva(repositorio);

    await expect(
      cancelarReserva.execute({ reservaId: reserva.id, usuarioId: OUTRO_ID }),
    ).rejects.toBeInstanceOf(PermissaoNegadaError);
    expect(await repositorio.listarPorUsuario(DONO_ID)).toEqual([reserva]);
  });

  it('bloqueia o cancelamento de reserva inexistente', async () => {
    const repositorio = new RepositorioDeReservasFake();
    const cancelarReserva = new CancelarReserva(repositorio);

    await expect(
      cancelarReserva.execute({ reservaId: 'reserva-inexistente', usuarioId: DONO_ID }),
    ).rejects.toBeInstanceOf(PermissaoNegadaError);
  });
});

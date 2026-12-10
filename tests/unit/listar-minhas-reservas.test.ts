import { describe, expect, it } from 'vitest';
import { ListarMinhasReservas } from '@/application/reserva/listar-minhas-reservas';
import { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import type {
  DadosNovaReserva,
  RepositorioDeReservas,
} from '@/domain/reserva/ports/repositorio-de-reservas';
import type { Reserva } from '@/domain/reserva/reserva';

class RepositorioDeReservasFake implements RepositorioDeReservas {
  constructor(private readonly reservas: Reserva[]) {}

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
    const reserva = this.reservas.find((item) => item.id === id);
    if (!reserva) {
      throw new Error('reserva nao encontrada');
    }
    return { ...reserva, canceladaEm: new Date() };
  }
}

type DadosDeTeste = Readonly<{
  id: string;
  usuarioId: string;
  canceladaEm?: Date;
}>;

function criarReserva(dados: DadosDeTeste): Reserva {
  return {
    id: dados.id,
    salaId: 'sala-1',
    usuarioId: dados.usuarioId,
    intervalo: new IntervaloReserva(
      new Date('2026-03-10T10:00:00.000Z'),
      new Date('2026-03-10T11:00:00.000Z'),
    ),
    canceladaEm: dados.canceladaEm ?? null,
    criadaEm: new Date(),
  };
}

describe('ListarMinhasReservas', () => {
  it('retorna apenas as reservas ativas do usuario informado', async () => {
    const minhaAtiva = criarReserva({ id: 'minha-ativa', usuarioId: 'usuario-1' });
    const minhaCancelada = criarReserva({
      id: 'minha-cancelada',
      usuarioId: 'usuario-1',
      canceladaEm: new Date('2026-03-10T09:00:00.000Z'),
    });
    const deOutroUsuario = criarReserva({ id: 'de-outro', usuarioId: 'usuario-2' });
    const repositorio = new RepositorioDeReservasFake([
      minhaAtiva,
      minhaCancelada,
      deOutroUsuario,
    ]);
    const listarMinhasReservas = new ListarMinhasReservas(repositorio);

    const reservas = await listarMinhasReservas.execute('usuario-1');

    expect(reservas).toEqual([minhaAtiva]);
  });

  it('retorna lista vazia quando o usuario nao tem reservas ativas', async () => {
    const repositorio = new RepositorioDeReservasFake([]);
    const listarMinhasReservas = new ListarMinhasReservas(repositorio);

    const reservas = await listarMinhasReservas.execute('usuario-1');

    expect(reservas).toEqual([]);
  });
});

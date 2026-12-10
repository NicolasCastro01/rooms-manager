import { describe, expect, it } from 'vitest';
import { ListarReservasDaSala } from '@/application/agenda/listar-reservas-da-sala';
import type { JanelaAgenda } from '@/domain/agenda/janela-agenda';
import type { RepositorioDeAgenda } from '@/domain/agenda/ports/repositorio-de-agenda';
import { IntervaloReserva } from '@/domain/reserva/intervalo-reserva';
import type { Reserva } from '@/domain/reserva/reserva';

class RepositorioDeAgendaFake implements RepositorioDeAgenda {
  constructor(private readonly reservas: Reserva[]) {}

  async listarPorSalaEIntervalo(salaId: string, janela: JanelaAgenda): Promise<Reserva[]> {
    return this.reservas.filter(
      (reserva) =>
        reserva.salaId === salaId &&
        reserva.canceladaEm === null &&
        reserva.intervalo.inicio < janela.fim &&
        janela.inicio < reserva.intervalo.fim,
    );
  }
}

type DadosDeTeste = Readonly<{
  id: string;
  salaId: string;
  inicio: Date;
  fim: Date;
  canceladaEm?: Date;
}>;

function criarReserva(dados: DadosDeTeste): Reserva {
  return {
    id: dados.id,
    salaId: dados.salaId,
    usuarioId: 'usuario-1',
    intervalo: new IntervaloReserva(dados.inicio, dados.fim),
    canceladaEm: dados.canceladaEm ?? null,
    criadaEm: new Date(),
  };
}

describe('ListarReservasDaSala', () => {
  const janela: JanelaAgenda = {
    inicio: new Date('2026-03-10T00:00:00.000Z'),
    fim: new Date('2026-03-11T00:00:00.000Z'),
  };

  it('retorna apenas reservas ativas da sala dentro da janela', async () => {
    const dentroDaJanela = criarReserva({
      id: 'dentro',
      salaId: 'sala-1',
      inicio: new Date('2026-03-10T10:00:00.000Z'),
      fim: new Date('2026-03-10T11:00:00.000Z'),
    });
    const deOutraSala = criarReserva({
      id: 'outra-sala',
      salaId: 'sala-2',
      inicio: new Date('2026-03-10T10:00:00.000Z'),
      fim: new Date('2026-03-10T11:00:00.000Z'),
    });
    const cancelada = criarReserva({
      id: 'cancelada',
      salaId: 'sala-1',
      inicio: new Date('2026-03-10T12:00:00.000Z'),
      fim: new Date('2026-03-10T13:00:00.000Z'),
      canceladaEm: new Date('2026-03-10T09:00:00.000Z'),
    });
    const foraDaJanela = criarReserva({
      id: 'fora',
      salaId: 'sala-1',
      inicio: new Date('2026-03-12T10:00:00.000Z'),
      fim: new Date('2026-03-12T11:00:00.000Z'),
    });
    const repositorio = new RepositorioDeAgendaFake([
      dentroDaJanela,
      deOutraSala,
      cancelada,
      foraDaJanela,
    ]);
    const listarReservasDaSala = new ListarReservasDaSala(repositorio);

    const reservas = await listarReservasDaSala.execute({ salaId: 'sala-1', janela });

    expect(reservas).toEqual([dentroDaJanela]);
  });

  it('inclui reserva que cruza o limite inicial da janela', async () => {
    const atravessandoOInicio = criarReserva({
      id: 'atravessando',
      salaId: 'sala-1',
      inicio: new Date('2026-03-09T23:00:00.000Z'),
      fim: new Date('2026-03-10T01:00:00.000Z'),
    });
    const repositorio = new RepositorioDeAgendaFake([atravessandoOInicio]);
    const listarReservasDaSala = new ListarReservasDaSala(repositorio);

    const reservas = await listarReservasDaSala.execute({ salaId: 'sala-1', janela });

    expect(reservas).toEqual([atravessandoOInicio]);
  });
});

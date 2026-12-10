import { describe, expect, it } from 'vitest';
import { mapearReservaParaCelula } from '@/domain/agenda/celula-da-grade';
import { calcularJanelaDoDia } from '@/domain/agenda/janela-agenda';

const DIA = calcularJanelaDoDia(new Date('2026-03-10T21:00:00.000Z'));

describe('mapear reserva para celula da grade', () => {
  it('mapeia uma reserva totalmente dentro do dia para minutos desde o inicio', () => {
    const celula = mapearReservaParaCelula(
      {
        id: 'reserva-1',
        intervalo: {
          inicio: new Date('2026-03-10T22:00:00.000Z'),
          fim: new Date('2026-03-10T23:00:00.000Z'),
        },
      },
      DIA,
    );

    expect(celula).toEqual({ reservaId: 'reserva-1', inicioEmMinutos: 60, fimEmMinutos: 120 });
  });

  it('recorta para o fim do dia uma reserva que cruza a virada', () => {
    const celula = mapearReservaParaCelula(
      {
        id: 'reserva-2',
        intervalo: {
          inicio: new Date('2026-03-11T20:00:00.000Z'),
          fim: new Date('2026-03-11T22:00:00.000Z'),
        },
      },
      DIA,
    );

    expect(celula).toEqual({ reservaId: 'reserva-2', inicioEmMinutos: 1380, fimEmMinutos: 1440 });
  });

  it('recorta para o inicio do dia seguinte a parte que sobra da reserva', () => {
    const diaSeguinte = calcularJanelaDoDia(DIA.fim);

    const celula = mapearReservaParaCelula(
      {
        id: 'reserva-2',
        intervalo: {
          inicio: new Date('2026-03-11T20:00:00.000Z'),
          fim: new Date('2026-03-11T22:00:00.000Z'),
        },
      },
      diaSeguinte,
    );

    expect(celula).toEqual({ reservaId: 'reserva-2', inicioEmMinutos: 0, fimEmMinutos: 60 });
  });

  it('retorna null para uma reserva fora do dia', () => {
    const celula = mapearReservaParaCelula(
      {
        id: 'reserva-3',
        intervalo: {
          inicio: new Date('2026-03-12T01:00:00.000Z'),
          fim: new Date('2026-03-12T02:00:00.000Z'),
        },
      },
      DIA,
    );

    expect(celula).toBeNull();
  });

  it('retorna null quando a reserva termina exatamente no inicio do dia', () => {
    const celula = mapearReservaParaCelula(
      {
        id: 'reserva-4',
        intervalo: {
          inicio: new Date('2026-03-10T20:00:00.000Z'),
          fim: new Date('2026-03-10T21:00:00.000Z'),
        },
      },
      DIA,
    );

    expect(celula).toBeNull();
  });
});

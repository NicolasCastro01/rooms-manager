import { describe, expect, it } from 'vitest';
import {
  calcularDiasDaSemana,
  calcularJanelaDaSemana,
  calcularJanelaDoDia,
} from '@/domain/agenda/janela-agenda';

describe('janela de agenda', () => {
  it('calcula a janela do dia como 24 horas a partir do inicio informado', () => {
    const inicio = new Date('2026-03-10T00:00:00.000Z');

    const janela = calcularJanelaDoDia(inicio);

    expect(janela).toEqual({ inicio, fim: new Date('2026-03-11T00:00:00.000Z') });
  });

  it('calcula a janela da semana como 7 dias a partir do inicio informado', () => {
    const inicio = new Date('2026-03-09T00:00:00.000Z');

    const janela = calcularJanelaDaSemana(inicio);

    expect(janela).toEqual({ inicio, fim: new Date('2026-03-16T00:00:00.000Z') });
  });

  it('calcula os sete dias da semana como janelas consecutivas de um dia', () => {
    const inicio = new Date('2026-03-09T00:00:00.000Z');

    const dias = calcularDiasDaSemana(inicio);

    expect(dias).toHaveLength(7);
    expect(dias[0]).toEqual({
      inicio: new Date('2026-03-09T00:00:00.000Z'),
      fim: new Date('2026-03-10T00:00:00.000Z'),
    });
    expect(dias[6]).toEqual({
      inicio: new Date('2026-03-15T00:00:00.000Z'),
      fim: new Date('2026-03-16T00:00:00.000Z'),
    });
  });

  it('preserva um horario de virada que nao e meia-noite UTC', () => {
    const inicio = new Date('2026-03-10T21:00:00.000Z');

    const janela = calcularJanelaDoDia(inicio);

    expect(janela.fim).toEqual(new Date('2026-03-11T21:00:00.000Z'));
  });
});

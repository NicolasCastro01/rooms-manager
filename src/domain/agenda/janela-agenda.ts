export type JanelaAgenda = Readonly<{ inicio: Date; fim: Date }>;

const MS_POR_MINUTO = 60_000;
const MINUTOS_POR_HORA = 60;
const HORAS_POR_DIA = 24;
const MS_POR_DIA = MINUTOS_POR_HORA * HORAS_POR_DIA * MS_POR_MINUTO;
const DIAS_POR_SEMANA = 7;

function adicionarDias(data: Date, dias: number): Date {
  return new Date(data.getTime() + dias * MS_POR_DIA);
}

export function calcularJanelaDoDia(inicioDoDia: Date): JanelaAgenda {
  return { inicio: inicioDoDia, fim: adicionarDias(inicioDoDia, 1) };
}

export function calcularJanelaDaSemana(inicioDaSemana: Date): JanelaAgenda {
  return { inicio: inicioDaSemana, fim: adicionarDias(inicioDaSemana, DIAS_POR_SEMANA) };
}

export function calcularDiasDaSemana(inicioDaSemana: Date): JanelaAgenda[] {
  return Array.from({ length: DIAS_POR_SEMANA }, (_, indice) =>
    calcularJanelaDoDia(adicionarDias(inicioDaSemana, indice)),
  );
}

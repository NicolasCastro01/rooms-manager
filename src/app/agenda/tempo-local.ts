export function inicioDoDiaLocal(data: Date): Date {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

export function adicionarDiasLocal(data: Date, dias: number): Date {
  const resultado = new Date(data);
  resultado.setDate(resultado.getDate() + dias);
  return resultado;
}

const DIAS_POR_SEMANA = 7;

export function inicioDaSemanaLocal(data: Date): Date {
  const inicioDoDia = inicioDoDiaLocal(data);
  const diasDesdeSegunda = (inicioDoDia.getDay() + DIAS_POR_SEMANA - 1) % DIAS_POR_SEMANA;
  return adicionarDiasLocal(inicioDoDia, -diasDesdeSegunda);
}

export function horaLocalDoDia(diaLocalMidnight: Date, hora: number): Date {
  const resultado = new Date(diaLocalMidnight);
  resultado.setHours(hora, 0, 0, 0);
  return resultado;
}

export function formatarHora(data: Date): string {
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatarData(data: Date): string {
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', weekday: 'short' });
}

export function paraValorDeDataInput(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function deValorDeDataInput(valor: string): Date {
  const [anoTexto, mesTexto, diaTexto] = valor.split('-');
  return new Date(Number(anoTexto), Number(mesTexto) - 1, Number(diaTexto));
}

import { IntervaloInvalidoError } from './erros';

export class IntervaloReserva {
  readonly inicio: Date;
  readonly fim: Date;

  constructor(inicio: Date, fim: Date) {
    if (fim.getTime() <= inicio.getTime()) {
      throw new IntervaloInvalidoError();
    }
    this.inicio = inicio;
    this.fim = fim;
  }
}

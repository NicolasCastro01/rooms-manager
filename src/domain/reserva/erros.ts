export class IntervaloInvalidoError extends Error {
  constructor() {
    super('fim deve ser maior que inicio');
    this.name = 'IntervaloInvalidoError';
  }
}

export class ConflitoDeReservaError extends Error {
  constructor() {
    super('horario indisponivel nesta sala');
    this.name = 'ConflitoDeReservaError';
  }
}

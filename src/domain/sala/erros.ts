export class NomeDeSalaInvalidoError extends Error {
  constructor() {
    super('nome da sala nao pode ser vazio');
    this.name = 'NomeDeSalaInvalidoError';
  }
}

export class CapacidadeDeSalaInvalidaError extends Error {
  constructor() {
    super('capacidade da sala deve ser maior que zero');
    this.name = 'CapacidadeDeSalaInvalidaError';
  }
}

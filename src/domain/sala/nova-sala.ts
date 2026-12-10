import { CapacidadeDeSalaInvalidaError, NomeDeSalaInvalidoError } from './erros';

export class NovaSala {
  readonly nome: string;
  readonly capacidade: number;

  constructor(nome: string, capacidade: number) {
    const nomeNormalizado = nome.trim();
    if (nomeNormalizado.length === 0) {
      throw new NomeDeSalaInvalidoError();
    }
    if (!Number.isInteger(capacidade) || capacidade <= 0) {
      throw new CapacidadeDeSalaInvalidaError();
    }
    this.nome = nomeNormalizado;
    this.capacidade = capacidade;
  }
}

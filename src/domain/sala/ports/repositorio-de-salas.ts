import type { Sala } from '../sala';

export type DadosNovaSala = Readonly<{ nome: string; capacidade: number }>;

export interface RepositorioDeSalas {
  criar(dados: DadosNovaSala): Promise<Sala>;
  listarTodas(): Promise<Sala[]>;
}

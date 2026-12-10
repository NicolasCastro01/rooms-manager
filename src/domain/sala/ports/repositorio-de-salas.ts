import type { Sala } from '../sala';

export interface RepositorioDeSalas {
  listarTodas(): Promise<Sala[]>;
}

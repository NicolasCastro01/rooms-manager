import type { Sessao } from '../sessao';

export interface CodificadorDeSessao {
  codificar(sessao: Sessao): string;
  decodificar(token: string): Sessao | null;
}

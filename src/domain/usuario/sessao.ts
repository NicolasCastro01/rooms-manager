import type { Papel } from './papel';

export type Sessao = Readonly<{
  usuarioId: string;
  papel: Papel;
}>;

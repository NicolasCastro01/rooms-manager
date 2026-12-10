import type { Papel } from './papel';

export type Usuario = Readonly<{
  id: string;
  email: string;
  senhaHash: string;
  papel: Papel;
}>;

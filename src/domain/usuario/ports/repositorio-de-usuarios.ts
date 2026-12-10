import type { Usuario } from '../usuario';

export interface RepositorioDeUsuarios {
  buscarPorEmail(email: string): Promise<Usuario | null>;
}

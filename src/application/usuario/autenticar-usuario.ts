import { CredenciaisInvalidasError } from '@/domain/usuario/erros';
import type { RepositorioDeUsuarios } from '@/domain/usuario/ports/repositorio-de-usuarios';
import type { VerificadorDeSenha } from '@/domain/usuario/ports/verificador-de-senha';
import type { Sessao } from '@/domain/usuario/sessao';

export type EntradaAutenticarUsuario = Readonly<{
  email: string;
  senha: string;
}>;

export class AutenticarUsuario {
  constructor(
    private readonly usuarios: RepositorioDeUsuarios,
    private readonly senhas: VerificadorDeSenha,
  ) {}

  async execute(entrada: EntradaAutenticarUsuario): Promise<Sessao> {
    const usuario = await this.usuarios.buscarPorEmail(entrada.email);
    if (!usuario || !(await this.senhas.conferir(entrada.senha, usuario.senhaHash))) {
      throw new CredenciaisInvalidasError();
    }
    return { usuarioId: usuario.id, papel: usuario.papel };
  }
}

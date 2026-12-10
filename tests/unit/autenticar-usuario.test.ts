import { describe, expect, it } from 'vitest';
import { AutenticarUsuario } from '@/application/usuario/autenticar-usuario';
import { CredenciaisInvalidasError } from '@/domain/usuario/erros';
import type { RepositorioDeUsuarios } from '@/domain/usuario/ports/repositorio-de-usuarios';
import type { VerificadorDeSenha } from '@/domain/usuario/ports/verificador-de-senha';
import type { Usuario } from '@/domain/usuario/usuario';

const USUARIO: Usuario = {
  id: 'usuario-1',
  email: 'ana@exemplo.com',
  senhaHash: 'hash-correto',
  papel: 'admin',
};
const SENHA_CORRETA = 'senha-correta';

class RepositorioDeUsuariosFake implements RepositorioDeUsuarios {
  async buscarPorEmail(email: string): Promise<Usuario | null> {
    return email === USUARIO.email ? USUARIO : null;
  }
}

class VerificadorDeSenhaFake implements VerificadorDeSenha {
  async conferir(senha: string, hash: string): Promise<boolean> {
    return senha === SENHA_CORRETA && hash === USUARIO.senhaHash;
  }
}

const criarAutenticarUsuario = (): AutenticarUsuario =>
  new AutenticarUsuario(new RepositorioDeUsuariosFake(), new VerificadorDeSenhaFake());

describe('AutenticarUsuario', () => {
  it('retorna sessao com o papel do usuario quando as credenciais sao validas', async () => {
    const sessao = await criarAutenticarUsuario().execute({
      email: USUARIO.email,
      senha: SENHA_CORRETA,
    });

    expect(sessao).toEqual({ usuarioId: USUARIO.id, papel: USUARIO.papel });
  });

  it('rejeita quando o e-mail nao existe', async () => {
    await expect(
      criarAutenticarUsuario().execute({ email: 'desconhecido@exemplo.com', senha: SENHA_CORRETA }),
    ).rejects.toBeInstanceOf(CredenciaisInvalidasError);
  });

  it('rejeita quando a senha esta incorreta', async () => {
    await expect(
      criarAutenticarUsuario().execute({ email: USUARIO.email, senha: 'senha-errada' }),
    ).rejects.toBeInstanceOf(CredenciaisInvalidasError);
  });
});

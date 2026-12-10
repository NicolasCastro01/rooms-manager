import type { PrismaClient } from '@prisma/client';
import type { RepositorioDeUsuarios } from '@/domain/usuario/ports/repositorio-de-usuarios';
import type { Usuario } from '@/domain/usuario/usuario';

export class RepositorioDeUsuariosPrisma implements RepositorioDeUsuarios {
  constructor(private readonly prisma: PrismaClient) {}

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const usuario = await this.prisma.user.findUnique({ where: { email } });
    if (!usuario) {
      return null;
    }
    return {
      id: usuario.id,
      email: usuario.email,
      senhaHash: usuario.passwordHash,
      papel: usuario.role,
    };
  }
}

import { PrismaClient } from '@prisma/client';
import { HashDeSenhaScrypt } from '../../src/infrastructure/senha/hash-de-senha-scrypt';

export const EMAIL_USUARIO_E2E = 'usuaria.e2e@reservas.local';
export const SENHA_USUARIO_E2E = 'senha-e2e-123';
export const EMAIL_ADMIN_E2E = 'admin.e2e@reservas.local';
export const SENHA_ADMIN_E2E = 'senha-e2e-123';
const NOME_SALA_E2E = 'Sala E2E';
const CAPACIDADE_SALA_E2E = 4;

async function semearUsuario(prisma: PrismaClient): Promise<void> {
  const hashDeSenha = new HashDeSenhaScrypt();
  await prisma.user.upsert({
    where: { email: EMAIL_USUARIO_E2E },
    update: {},
    create: {
      email: EMAIL_USUARIO_E2E,
      passwordHash: await hashDeSenha.gerar(SENHA_USUARIO_E2E),
      role: 'usuario',
    },
  });
  await prisma.user.upsert({
    where: { email: EMAIL_ADMIN_E2E },
    update: {},
    create: {
      email: EMAIL_ADMIN_E2E,
      passwordHash: await hashDeSenha.gerar(SENHA_ADMIN_E2E),
      role: 'admin',
    },
  });
}

async function semearSala(prisma: PrismaClient): Promise<void> {
  await prisma.room.create({ data: { name: NOME_SALA_E2E, capacity: CAPACIDADE_SALA_E2E } });
}

async function limparBancoDeTeste(prisma: PrismaClient): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
}

export default async function globalSetup(): Promise<void> {
  const prisma = new PrismaClient();
  await limparBancoDeTeste(prisma);
  await semearUsuario(prisma);
  await semearSala(prisma);
  await prisma.$disconnect();
}

import { PrismaClient } from '@prisma/client';
import { HashDeSenhaScrypt } from '../src/infrastructure/senha/hash-de-senha-scrypt';

const prisma = new PrismaClient();
const hashDeSenha = new HashDeSenhaScrypt();

const ADMIN_EMAIL = 'admin@reservas.local';
const ADMIN_SENHA = 'admin123';
const USUARIO_EMAIL = 'usuaria@reservas.local';
const USUARIO_SENHA = 'usuaria123';
const SALA_NOME = 'Sala de Reuniao 1';
const SALA_CAPACIDADE = 6;

async function semearUsuario(
  email: string,
  senha: string,
  role: 'admin' | 'usuario',
): Promise<void> {
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash: await hashDeSenha.gerar(senha), role },
  });
}

async function semearSala(): Promise<void> {
  const salaExistente = await prisma.room.findFirst({ where: { name: SALA_NOME } });
  if (salaExistente) {
    return;
  }
  await prisma.room.create({ data: { name: SALA_NOME, capacity: SALA_CAPACIDADE } });
}

async function seed(): Promise<void> {
  await semearUsuario(ADMIN_EMAIL, ADMIN_SENHA, 'admin');
  await semearUsuario(USUARIO_EMAIL, USUARIO_SENHA, 'usuario');
  await semearSala();
}

seed()
  .then(() => process.stdout.write('seed: concluido\n'))
  .catch((erro: unknown) => {
    process.stderr.write(`seed: falhou - ${String(erro)}\n`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

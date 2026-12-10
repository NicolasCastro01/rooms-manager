import { CheckHealth } from '@/application/check-health';
import { ListarReservasDaSala } from '@/application/agenda/listar-reservas-da-sala';
import { CancelarReserva } from '@/application/reserva/cancelar-reserva';
import { CriarReserva } from '@/application/reserva/criar-reserva';
import { ListarMinhasReservas } from '@/application/reserva/listar-minhas-reservas';
import { CadastrarSala } from '@/application/sala/cadastrar-sala';
import { ListarSalas } from '@/application/sala/listar-salas';
import { AutenticarUsuario } from '@/application/usuario/autenticar-usuario';
import type { JanelaAgenda } from '@/domain/agenda/janela-agenda';
import type { Reserva } from '@/domain/reserva/reserva';
import type { Sala } from '@/domain/sala/sala';
import type { Papel } from '@/domain/usuario/papel';
import type { Sessao } from '@/domain/usuario/sessao';
import { RepositorioDeAgendaPrisma } from '@/infrastructure/agenda/repositorio-de-agenda-prisma';
import { prisma } from '@/infrastructure/prisma/cliente-prisma';
import { RepositorioDeReservasPrisma } from '@/infrastructure/reserva/repositorio-de-reservas-prisma';
import { RepositorioDeSalasPrisma } from '@/infrastructure/sala/repositorio-de-salas-prisma';
import { HashDeSenhaScrypt } from '@/infrastructure/senha/hash-de-senha-scrypt';
import { CodificadorDeSessaoHmac } from '@/infrastructure/sessao/codificador-de-sessao-hmac';
import { SystemClock } from '@/infrastructure/system-clock';
import { RepositorioDeUsuariosPrisma } from '@/infrastructure/usuario/repositorio-de-usuarios-prisma';

const SEGREDO_SESSAO_PADRAO = 'reservas-dev-secret-troque-em-producao';

const hashDeSenha = new HashDeSenhaScrypt();
const codificadorDeSessao = new CodificadorDeSessaoHmac(
  process.env.SESSION_SECRET ?? SEGREDO_SESSAO_PADRAO,
);

export const makeCheckHealth = (): CheckHealth => new CheckHealth(new SystemClock());

export type EntradaCriarReservaApp = Readonly<{
  salaId: string;
  usuarioId: string;
  inicio: Date;
  fim: Date;
}>;

export const autenticarUsuario = (email: string, senha: string): Promise<Sessao> =>
  new AutenticarUsuario(new RepositorioDeUsuariosPrisma(prisma), hashDeSenha).execute({
    email,
    senha,
  });

export const criarReserva = (entrada: EntradaCriarReservaApp): Promise<Reserva> =>
  new CriarReserva(new RepositorioDeReservasPrisma(prisma)).execute(entrada);

export const listarMinhasReservas = (usuarioId: string): Promise<Reserva[]> =>
  new ListarMinhasReservas(new RepositorioDeReservasPrisma(prisma)).execute(usuarioId);

export type EntradaCancelarReservaApp = Readonly<{ reservaId: string; usuarioId: string }>;

export const cancelarReserva = (entrada: EntradaCancelarReservaApp): Promise<Reserva> =>
  new CancelarReserva(new RepositorioDeReservasPrisma(prisma)).execute(entrada);

export const listarSalas = (): Promise<Sala[]> =>
  new ListarSalas(new RepositorioDeSalasPrisma(prisma)).execute();

export const listarReservasDaSala = (salaId: string, janela: JanelaAgenda): Promise<Reserva[]> =>
  new ListarReservasDaSala(new RepositorioDeAgendaPrisma(prisma)).execute({ salaId, janela });

export type EntradaCadastrarSalaApp = Readonly<{
  papel: Papel;
  nome: string;
  capacidade: number;
}>;

export const cadastrarSala = (entrada: EntradaCadastrarSalaApp): Promise<Sala> =>
  new CadastrarSala(new RepositorioDeSalasPrisma(prisma)).execute(entrada);

export const codificarSessao = (sessao: Sessao): string => codificadorDeSessao.codificar(sessao);

export const decodificarSessao = (token: string): Sessao | null =>
  codificadorDeSessao.decodificar(token);

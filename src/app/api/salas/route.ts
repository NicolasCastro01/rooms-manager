import { NextResponse } from 'next/server';
import { lerSessaoAtual } from '@/app/sessao';
import { CapacidadeDeSalaInvalidaError, NomeDeSalaInvalidoError } from '@/domain/sala/erros';
import type { Sala } from '@/domain/sala/sala';
import { PermissaoNegadaError } from '@/domain/usuario/erros';
import type { Sessao } from '@/domain/usuario/sessao';
import { cadastrarSala } from '@/main/composition-root';

export const dynamic = 'force-dynamic';

type CorpoSala = Readonly<{ nome?: unknown; capacidade?: unknown }>;

function dadosValidos(corpo: CorpoSala): corpo is { nome: string; capacidade: number } {
  return typeof corpo.nome === 'string' && typeof corpo.capacidade === 'number';
}

function respostaDeErro(erro: unknown): Response {
  if (erro instanceof NomeDeSalaInvalidoError) {
    return NextResponse.json({ error: 'o nome da sala nao pode ser vazio' }, { status: 400 });
  }
  if (erro instanceof CapacidadeDeSalaInvalidaError) {
    return NextResponse.json(
      { error: 'a capacidade deve ser um numero inteiro maior que zero' },
      { status: 400 },
    );
  }
  if (erro instanceof PermissaoNegadaError) {
    return NextResponse.json(
      { error: 'apenas administradores podem cadastrar salas' },
      { status: 403 },
    );
  }
  throw erro;
}

function respostaDeSala(sala: Sala): Response {
  return NextResponse.json({ id: sala.id, nome: sala.nome, capacidade: sala.capacidade }, { status: 201 });
}

async function processarCadastro(
  sessao: Sessao,
  corpo: { nome: string; capacidade: number },
): Promise<Response> {
  try {
    const sala = await cadastrarSala({ papel: sessao.papel, nome: corpo.nome, capacidade: corpo.capacidade });
    return respostaDeSala(sala);
  } catch (erro) {
    return respostaDeErro(erro);
  }
}

export async function POST(request: Request): Promise<Response> {
  const sessao = await lerSessaoAtual();
  if (!sessao) {
    return NextResponse.json({ error: 'sessao invalida' }, { status: 401 });
  }

  const corpo = (await request.json()) as CorpoSala;
  if (!dadosValidos(corpo)) {
    return NextResponse.json({ error: 'nome e capacidade sao obrigatorios' }, { status: 400 });
  }

  return processarCadastro(sessao, corpo);
}

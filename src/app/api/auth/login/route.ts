import { NextResponse } from 'next/server';
import { NOME_COOKIE_SESSAO } from '@/app/sessao';
import { CredenciaisInvalidasError } from '@/domain/usuario/erros';
import type { Sessao } from '@/domain/usuario/sessao';
import { autenticarUsuario, codificarSessao } from '@/main/composition-root';

export const dynamic = 'force-dynamic';

const UM_DIA_EM_SEGUNDOS = 60 * 60 * 24;

type CorpoLogin = Readonly<{ email?: unknown; senha?: unknown }>;

function credenciaisValidas(corpo: CorpoLogin): corpo is { email: string; senha: string } {
  return typeof corpo.email === 'string' && typeof corpo.senha === 'string';
}

function respostaComSessao(sessao: Sessao): Response {
  const resposta = NextResponse.json({ papel: sessao.papel });
  resposta.cookies.set(NOME_COOKIE_SESSAO, codificarSessao(sessao), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: UM_DIA_EM_SEGUNDOS,
  });
  return resposta;
}

export async function POST(request: Request): Promise<Response> {
  const corpo = (await request.json()) as CorpoLogin;
  if (!credenciaisValidas(corpo)) {
    return NextResponse.json({ error: 'e-mail e senha sao obrigatorios' }, { status: 400 });
  }

  try {
    return respostaComSessao(await autenticarUsuario(corpo.email, corpo.senha));
  } catch (erro) {
    if (erro instanceof CredenciaisInvalidasError) {
      return NextResponse.json({ error: 'e-mail ou senha invalidos' }, { status: 401 });
    }
    throw erro;
  }
}

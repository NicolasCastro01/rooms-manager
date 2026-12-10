import { NextResponse } from 'next/server';
import { NOME_COOKIE_SESSAO } from '@/app/sessao';

export const dynamic = 'force-dynamic';

export function POST(): Response {
  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(NOME_COOKIE_SESSAO, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return resposta;
}

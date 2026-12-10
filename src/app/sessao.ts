import { cookies } from 'next/headers';
import type { Sessao } from '@/domain/usuario/sessao';
import { decodificarSessao } from '@/main/composition-root';

export const NOME_COOKIE_SESSAO = 'sessao';

export async function lerSessaoAtual(): Promise<Sessao | null> {
  const armazenamento = await cookies();
  const token = armazenamento.get(NOME_COOKIE_SESSAO)?.value;
  if (!token) {
    return null;
  }
  return decodificarSessao(token);
}

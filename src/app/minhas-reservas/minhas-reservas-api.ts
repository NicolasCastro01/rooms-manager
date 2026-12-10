const HTTP_PROIBIDO = 403;
const MENSAGEM_PROIBIDO_PADRAO = 'Voce nao tem permissao para cancelar esta reserva.';
const MENSAGEM_ERRO_DE_REDE =
  'Nao foi possivel conectar ao servidor. Verifique sua conexao e tente novamente.';

export type ResultadoDeCancelamento =
  | Readonly<{ ok: true }>
  | Readonly<{ ok: false; error: string }>;

async function mensagemProibida(resposta: Response): Promise<string> {
  const corpo = (await resposta.json().catch(() => ({}))) as { error?: string };
  return corpo.error ?? MENSAGEM_PROIBIDO_PADRAO;
}

export async function cancelarMinhaReserva(reservaId: string): Promise<ResultadoDeCancelamento> {
  try {
    const resposta = await fetch(`/api/reservas/${reservaId}`, { method: 'DELETE' });
    if (resposta.ok) {
      return { ok: true };
    }
    if (resposta.status === HTTP_PROIBIDO) {
      return { ok: false, error: await mensagemProibida(resposta) };
    }
    return { ok: false, error: MENSAGEM_ERRO_DE_REDE };
  } catch {
    return { ok: false, error: MENSAGEM_ERRO_DE_REDE };
  }
}

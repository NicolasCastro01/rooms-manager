import { useEffect } from 'react';

export const DURACAO_DA_MENSAGEM_DE_SUCESSO_MS = 4000;

type MensagemComTipo = Readonly<{ tipo: 'erro' | 'sucesso' }>;

export function usarMensagemTemporizada<T extends MensagemComTipo>(
  mensagem: T | null,
  limparMensagem: (valor: T | null) => void,
): void {
  useEffect(() => {
    if (mensagem?.tipo !== 'sucesso') {
      return;
    }
    const temporizador = setTimeout(() => limparMensagem(null), DURACAO_DA_MENSAGEM_DE_SUCESSO_MS);
    return () => clearTimeout(temporizador);
  }, [mensagem, limparMensagem]);
}

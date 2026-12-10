'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { IndicadorDeCarregamento } from '@/app/indicador-de-carregamento';
import { usarMensagemTemporizada } from '@/app/usar-mensagem-temporizada';

const ID_AJUDA_DE_CAPACIDADE = 'capacidade-ajuda';

type Mensagem = Readonly<{ tipo: 'erro' | 'sucesso'; texto: string }>;

async function enviarSala(dados: {
  nome: string;
  capacidade: number;
}): Promise<{ ok: boolean; error?: string }> {
  const resposta = await fetch('/api/salas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
  const corpo = (await resposta.json()) as { error?: string };
  return { ok: resposta.ok, error: corpo.error };
}

export function FormularioCadastroDeSala() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [capacidade, setCapacidade] = useState('');
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);
  const [enviando, setEnviando] = useState(false);

  usarMensagemTemporizada(mensagem, setMensagem);

  async function handleSubmit(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setMensagem(null);
    setEnviando(true);
    const resultado = await enviarSala({ nome, capacidade: Number(capacidade) });
    setEnviando(false);
    if (!resultado.ok) {
      setMensagem({ tipo: 'erro', texto: resultado.error ?? 'Nao foi possivel cadastrar a sala.' });
      return;
    }
    setMensagem({ tipo: 'sucesso', texto: 'Sala cadastrada.' });
    setNome('');
    setCapacidade('');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1">
        <label htmlFor="nome" className="text-sm font-medium">
          Nome da sala
        </label>
        <input
          id="nome"
          name="nome"
          type="text"
          required
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
          className="min-h-touch rounded-md border border-border bg-surface px-3 py-2"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="capacidade" className="text-sm font-medium">
          Capacidade
        </label>
        <input
          id="capacidade"
          name="capacidade"
          type="number"
          min="1"
          step="1"
          required
          aria-describedby={ID_AJUDA_DE_CAPACIDADE}
          value={capacidade}
          onChange={(evento) => setCapacidade(evento.target.value)}
          className="min-h-touch rounded-md border border-border bg-surface px-3 py-2"
        />
        <p id={ID_AJUDA_DE_CAPACIDADE} className="text-sm text-muted-foreground">
          Numero de pessoas.
        </p>
      </div>
      {mensagem ? (
        <p
          role={mensagem.tipo === 'erro' ? 'alert' : 'status'}
          className={
            mensagem.tipo === 'erro'
              ? 'rounded-md border border-danger bg-surface px-3 py-2 text-sm text-danger'
              : 'rounded-md border border-success bg-surface px-3 py-2 text-sm text-success'
          }
        >
          {mensagem.tipo === 'erro' ? 'Erro: ' : 'Sucesso: '}
          {mensagem.texto}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={enviando}
        className="min-h-touch flex items-center justify-center gap-2 rounded-md bg-primary px-4 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enviando ? <IndicadorDeCarregamento /> : null}
        {enviando ? 'Cadastrando...' : 'Cadastrar sala'}
      </button>
    </form>
  );
}

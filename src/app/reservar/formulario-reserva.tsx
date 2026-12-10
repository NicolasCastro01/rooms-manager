'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

type FormularioReservaProps = Readonly<{
  salaId: string;
  nome: string;
  capacidade: number;
}>;

type Mensagem = Readonly<{ tipo: 'erro' | 'sucesso'; texto: string }>;

async function enviarReserva(dados: {
  salaId: string;
  inicio: string;
  fim: string;
}): Promise<{ ok: boolean; error?: string }> {
  const resposta = await fetch('/api/reservas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      salaId: dados.salaId,
      inicio: new Date(dados.inicio).toISOString(),
      fim: new Date(dados.fim).toISOString(),
    }),
  });
  const corpo = (await resposta.json()) as { error?: string };
  return { ok: resposta.ok, error: corpo.error };
}

export function FormularioReserva({ salaId, nome, capacidade }: FormularioReservaProps) {
  const router = useRouter();
  const [inicio, setInicio] = useState('');
  const [fim, setFim] = useState('');
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);
  const [enviando, setEnviando] = useState(false);

  function intervaloInvalido(): boolean {
    return !inicio || !fim || new Date(fim).getTime() <= new Date(inicio).getTime();
  }

  async function handleSubmit(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setMensagem(null);
    if (intervaloInvalido()) {
      setMensagem({ tipo: 'erro', texto: 'O fim deve ser depois do inicio.' });
      return;
    }
    setEnviando(true);
    const resultado = await enviarReserva({ salaId, inicio, fim });
    setEnviando(false);
    if (!resultado.ok) {
      setMensagem({ tipo: 'erro', texto: resultado.error ?? 'Nao foi possivel reservar.' });
      return;
    }
    setMensagem({ tipo: 'sucesso', texto: 'Reserva confirmada.' });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="rounded-md border border-border bg-surface p-4">
        <p className="font-medium">{nome}</p>
        <p className="text-sm text-muted-foreground">Capacidade: {capacidade}</p>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="inicio" className="text-sm font-medium">
          Inicio
        </label>
        <input
          id="inicio"
          name="inicio"
          type="datetime-local"
          required
          value={inicio}
          onChange={(evento) => setInicio(evento.target.value)}
          className="min-h-touch rounded-md border border-border bg-surface px-3 py-2"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="fim" className="text-sm font-medium">
          Fim
        </label>
        <input
          id="fim"
          name="fim"
          type="datetime-local"
          required
          value={fim}
          onChange={(evento) => setFim(evento.target.value)}
          className="min-h-touch rounded-md border border-border bg-surface px-3 py-2"
        />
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
        className="min-h-touch rounded-md bg-primary px-4 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enviando ? 'Reservando...' : 'Reservar horario'}
      </button>
    </form>
  );
}

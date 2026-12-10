'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { IndicadorDeCarregamento } from '@/app/indicador-de-carregamento';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setErro(null);
    setEnviando(true);
    const resposta = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha }),
    });
    setEnviando(false);
    if (!resposta.ok) {
      const corpo = (await resposta.json()) as { error?: string };
      setErro(corpo.error ?? 'Nao foi possivel entrar.');
      return;
    }
    router.push('/reservar');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6">
      <h1 className="text-2xl font-semibold">Entrar</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-sm font-medium">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            className="min-h-touch rounded-md border border-border bg-surface px-3 py-2"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="senha" className="text-sm font-medium">
            Senha
          </label>
          <input
            id="senha"
            name="senha"
            type="password"
            required
            autoComplete="current-password"
            value={senha}
            onChange={(evento) => setSenha(evento.target.value)}
            className="min-h-touch rounded-md border border-border bg-surface px-3 py-2"
          />
        </div>
        {erro ? (
          <p
            role="alert"
            className="rounded-md border border-danger bg-surface px-3 py-2 text-sm text-danger"
          >
            Erro: {erro}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={enviando}
          className="min-h-touch flex items-center justify-center gap-2 rounded-md bg-primary px-4 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? <IndicadorDeCarregamento /> : null}
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}

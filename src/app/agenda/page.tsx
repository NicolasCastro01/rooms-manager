import { redirect } from 'next/navigation';
import { Navegacao } from '@/app/navegacao';
import { lerSessaoAtual } from '@/app/sessao';
import { listarSalas } from '@/main/composition-root';
import { AgendaGrade } from './agenda-grade';

export const dynamic = 'force-dynamic';

export default async function AgendaPage() {
  const sessao = await lerSessaoAtual();
  if (!sessao) {
    redirect('/login');
  }

  const salas = await listarSalas();
  const sala = salas[0];

  return (
    <>
      <Navegacao papel={sessao.papel} />
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-6 py-10">
        <h1 className="text-2xl font-semibold">Agenda</h1>
        {sala ? (
          <AgendaGrade salaId={sala.id} nome={sala.nome} />
        ) : (
          <p className="text-muted-foreground">Nenhuma sala cadastrada ainda.</p>
        )}
      </main>
    </>
  );
}

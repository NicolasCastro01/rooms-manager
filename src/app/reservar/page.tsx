import { redirect } from 'next/navigation';
import { Navegacao } from '@/app/navegacao';
import { lerSessaoAtual } from '@/app/sessao';
import { listarSalas } from '@/main/composition-root';
import { FormularioReserva } from './formulario-reserva';

export const dynamic = 'force-dynamic';

export default async function ReservarPage() {
  const sessao = await lerSessaoAtual();
  if (!sessao) {
    redirect('/login');
  }

  const salas = await listarSalas();
  const sala = salas[0];

  return (
    <>
      <Navegacao papel={sessao.papel} />
      <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-6">
        <h1 className="text-2xl font-semibold">Reservar</h1>
        {sala ? (
          <FormularioReserva salaId={sala.id} nome={sala.nome} capacidade={sala.capacidade} />
        ) : (
          <p className="text-muted-foreground">Nenhuma sala cadastrada ainda.</p>
        )}
      </main>
    </>
  );
}

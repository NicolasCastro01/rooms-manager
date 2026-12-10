import { redirect } from 'next/navigation';
import { Navegacao } from '@/app/navegacao';
import { lerSessaoAtual } from '@/app/sessao';
import { listarMinhasReservas, listarSalas } from '@/main/composition-root';
import { ListaDeMinhasReservas, type ResumoDeMinhaReserva } from './lista-de-minhas-reservas';

export const dynamic = 'force-dynamic';

const NOME_DE_SALA_PADRAO = 'Sala';

export default async function MinhasReservasPage() {
  const sessao = await lerSessaoAtual();
  if (!sessao) {
    redirect('/login');
  }

  const [reservas, salas] = await Promise.all([
    listarMinhasReservas(sessao.usuarioId),
    listarSalas(),
  ]);
  const nomesDeSalas = new Map(salas.map((sala) => [sala.id, sala.nome]));
  const resumos: ResumoDeMinhaReserva[] = reservas.map((reserva) => ({
    id: reserva.id,
    salaNome: nomesDeSalas.get(reserva.salaId) ?? NOME_DE_SALA_PADRAO,
    inicio: reserva.intervalo.inicio.toISOString(),
    fim: reserva.intervalo.fim.toISOString(),
  }));

  return (
    <>
      <Navegacao papel={sessao.papel} />
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-6 py-10">
        <h1 className="text-2xl font-semibold">Minhas reservas</h1>
        <ListaDeMinhasReservas reservas={resumos} />
      </main>
    </>
  );
}

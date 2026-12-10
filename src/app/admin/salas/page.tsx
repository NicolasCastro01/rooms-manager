import { redirect } from 'next/navigation';
import { Navegacao } from '@/app/navegacao';
import { lerSessaoAtual } from '@/app/sessao';
import { listarSalas } from '@/main/composition-root';
import { FormularioCadastroDeSala } from './formulario-cadastro-de-sala';

export const dynamic = 'force-dynamic';

const PAPEL_COM_ACESSO = 'admin';

export default async function AdminSalasPage() {
  const sessao = await lerSessaoAtual();
  if (!sessao) {
    redirect('/login');
  }
  if (sessao.papel !== PAPEL_COM_ACESSO) {
    redirect('/reservar');
  }

  const salas = await listarSalas();

  return (
    <>
      <Navegacao papel={sessao.papel} />
      <main className="mx-auto flex min-h-screen max-w-sm flex-col gap-8 px-6 py-10">
        <div className="flex flex-col gap-6">
          <h1 className="text-2xl font-semibold">Cadastrar sala</h1>
          <FormularioCadastroDeSala />
        </div>
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">Salas cadastradas</h2>
          {salas.length === 0 ? (
            <p className="text-muted-foreground">Nenhuma sala cadastrada ainda.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {salas.map((sala) => (
                <li key={sala.id} className="rounded-md border border-border bg-surface p-3">
                  <p className="font-medium">{sala.nome}</p>
                  <p className="text-sm text-muted-foreground">Capacidade: {sala.capacidade}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}

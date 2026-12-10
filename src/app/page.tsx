import { redirect } from 'next/navigation';
import { lerSessaoAtual } from '@/app/sessao';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const sessao = await lerSessaoAtual();
  redirect(sessao ? '/agenda' : '/login');
}

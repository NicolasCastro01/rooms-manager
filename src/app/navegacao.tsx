'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Papel } from '@/domain/usuario/papel';

type NavegacaoProps = Readonly<{ papel: Papel }>;

type ItemDeNavegacao = Readonly<{ rotulo: string; href: string }>;

const ITENS_PARA_QUALQUER_PAPEL: ItemDeNavegacao[] = [
  { rotulo: 'Agenda', href: '/agenda' },
  { rotulo: 'Minhas reservas', href: '/minhas-reservas' },
];

const ITEM_ADMIN: ItemDeNavegacao = { rotulo: 'Salas', href: '/admin/salas' };
const PAPEL_ADMIN: Papel = 'admin';

export function Navegacao({ papel }: NavegacaoProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [saindo, setSaindo] = useState(false);
  const itens =
    papel === PAPEL_ADMIN ? [...ITENS_PARA_QUALQUER_PAPEL, ITEM_ADMIN] : ITENS_PARA_QUALQUER_PAPEL;

  async function handleSair(): Promise<void> {
    setSaindo(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <nav
      aria-label="Navegacao principal"
      className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-6 py-3"
    >
      <ul className="flex flex-wrap items-center gap-4">
        {itens.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              className={
                pathname === item.href
                  ? 'font-medium text-primary'
                  : 'font-medium text-muted-foreground hover:text-foreground'
              }
            >
              {item.rotulo}
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={handleSair}
        disabled={saindo}
        className="min-h-touch rounded-md border border-border bg-surface px-4 font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saindo ? 'Saindo...' : 'Sair'}
      </button>
    </nav>
  );
}

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './tokens.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Reservas',
  description: 'Gerenciamento e reserva de recursos compartilhados',
};

type RootLayoutProps = Readonly<{ children: ReactNode }>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

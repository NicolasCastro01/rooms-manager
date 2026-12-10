'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alerta, type MensagemAlerta } from '@/app/agenda/alerta';
import { usarMensagemTemporizada } from '@/app/usar-mensagem-temporizada';
import { ItemDeReserva } from './item-de-reserva';
import { cancelarMinhaReserva } from './minhas-reservas-api';

export type ResumoDeMinhaReserva = Readonly<{
  id: string;
  salaNome: string;
  inicio: string;
  fim: string;
}>;

type ListaDeMinhasReservasProps = Readonly<{ reservas: ResumoDeMinhaReserva[] }>;

export function ListaDeMinhasReservas({ reservas }: ListaDeMinhasReservasProps) {
  const router = useRouter();
  const [mensagem, setMensagem] = useState<MensagemAlerta | null>(null);
  const [cancelandoId, setCancelandoId] = useState<string | null>(null);

  usarMensagemTemporizada(mensagem, setMensagem);

  async function cancelar(id: string): Promise<void> {
    setCancelandoId(id);
    const resultado = await cancelarMinhaReserva(id);
    setCancelandoId(null);
    if (!resultado.ok) {
      setMensagem({ tipo: 'erro', texto: resultado.error });
      return;
    }
    setMensagem({ tipo: 'sucesso', texto: 'Reserva cancelada.' });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      {mensagem ? <Alerta tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
      {reservas.length === 0 ? (
        <p className="text-muted-foreground">Voce ainda nao tem reservas.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {reservas.map((reserva) => (
            <ItemDeReserva
              key={reserva.id}
              reserva={reserva}
              cancelando={cancelandoId === reserva.id}
              onCancelar={() => cancelar(reserva.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

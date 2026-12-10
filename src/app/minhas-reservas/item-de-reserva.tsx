import { formatarData, formatarHora } from '@/app/agenda/tempo-local';
import type { ResumoDeMinhaReserva } from './lista-de-minhas-reservas';

type ItemDeReservaProps = Readonly<{
  reserva: ResumoDeMinhaReserva;
  cancelando: boolean;
  onCancelar: () => void;
}>;

export function ItemDeReserva({ reserva, cancelando, onCancelar }: ItemDeReservaProps) {
  const inicio = new Date(reserva.inicio);
  const fim = new Date(reserva.fim);
  return (
    <li
      data-reserva-id={reserva.id}
      className="flex flex-col gap-2 rounded-md border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="font-medium">{reserva.salaNome}</p>
        <p className="text-sm text-muted-foreground">
          {formatarData(inicio)} - {formatarHora(inicio)} a {formatarHora(fim)}
        </p>
      </div>
      <button
        type="button"
        onClick={onCancelar}
        disabled={cancelando}
        className="min-h-touch rounded-md border border-danger px-4 font-medium text-danger disabled:cursor-not-allowed disabled:opacity-60"
      >
        {cancelando ? 'Cancelando...' : 'Cancelar'}
      </button>
    </li>
  );
}

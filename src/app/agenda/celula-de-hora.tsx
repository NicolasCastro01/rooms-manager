type CelulaDeHoraProps = Readonly<{ hora: number; ocupada: boolean; onReservar: () => void }>;

const HORAS_POR_DIA = 24;

function rotuloDaHora(hora: number): string {
  const inicio = String(hora).padStart(2, '0');
  const fim = String((hora + 1) % HORAS_POR_DIA).padStart(2, '0');
  return `${inicio}:00 - ${fim}:00`;
}

export function CelulaDeHora({ hora, ocupada, onReservar }: CelulaDeHoraProps) {
  const rotulo = rotuloDaHora(hora);
  if (ocupada) {
    return (
      <li
        tabIndex={0}
        aria-label={`${rotulo}, ocupado`}
        className="min-h-touch rounded-md border border-border bg-surface-muted px-3 py-2 text-sm text-muted-foreground"
      >
        {rotulo} - Ocupado
      </li>
    );
  }
  return (
    <li>
      <button
        type="button"
        onClick={onReservar}
        className="min-h-touch w-full rounded-md border border-border bg-surface px-3 py-2 text-left text-sm hover:border-primary"
      >
        {rotulo} - Livre
      </button>
    </li>
  );
}

export type Visao = 'dia' | 'semana';

type BotaoDeVisaoProps = Readonly<{ rotulo: string; ativo: boolean; onClick: () => void }>;

function BotaoDeVisao({ rotulo, ativo, onClick }: BotaoDeVisaoProps) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={
        ativo
          ? 'min-h-touch rounded-sm bg-primary px-4 font-medium text-primary-foreground'
          : 'min-h-touch rounded-sm px-4 font-medium text-foreground hover:bg-surface'
      }
    >
      {rotulo}
    </button>
  );
}

type SeletorDeVisaoProps = Readonly<{ visao: Visao; onMudar: (visao: Visao) => void }>;

export function SeletorDeVisao({ visao, onMudar }: SeletorDeVisaoProps) {
  return (
    <div
      className="inline-flex gap-1 rounded-md border border-border bg-surface-muted p-1"
      role="group"
      aria-label="Visao da agenda"
    >
      <BotaoDeVisao rotulo="Dia" ativo={visao === 'dia'} onClick={() => onMudar('dia')} />
      <BotaoDeVisao rotulo="Semana" ativo={visao === 'semana'} onClick={() => onMudar('semana')} />
    </div>
  );
}

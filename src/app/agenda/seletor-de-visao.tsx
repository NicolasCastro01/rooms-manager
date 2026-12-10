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
          ? 'min-h-touch rounded-md bg-primary px-4 font-medium text-primary-foreground'
          : 'min-h-touch rounded-md border border-border bg-surface px-4 font-medium'
      }
    >
      {rotulo}
    </button>
  );
}

type SeletorDeVisaoProps = Readonly<{ visao: Visao; onMudar: (visao: Visao) => void }>;

export function SeletorDeVisao({ visao, onMudar }: SeletorDeVisaoProps) {
  return (
    <div className="flex gap-2" role="group" aria-label="Visao da agenda">
      <BotaoDeVisao rotulo="Dia" ativo={visao === 'dia'} onClick={() => onMudar('dia')} />
      <BotaoDeVisao rotulo="Semana" ativo={visao === 'semana'} onClick={() => onMudar('semana')} />
    </div>
  );
}

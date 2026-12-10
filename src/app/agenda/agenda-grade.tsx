'use client';

import { useState } from 'react';
import { GradeDaSemana } from './grade-da-semana';
import { GradeDoDia } from './grade-do-dia';
import { SeletorDeVisao, type Visao } from './seletor-de-visao';
import { deValorDeDataInput, inicioDoDiaLocal, paraValorDeDataInput } from './tempo-local';

type AgendaGradeProps = Readonly<{ salaId: string; nome: string }>;

export function AgendaGrade({ salaId, nome }: AgendaGradeProps) {
  const [referencia, setReferencia] = useState(() => inicioDoDiaLocal(new Date()));
  const [visao, setVisao] = useState<Visao>('dia');

  function selecionarDia(dia: Date): void {
    setReferencia(dia);
    setVisao('dia');
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-md border border-border bg-surface p-4">
        <p className="font-medium">{nome}</p>
      </div>
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <label htmlFor="agenda-data" className="text-sm font-medium">
          Data
        </label>
        <input
          id="agenda-data"
          type="date"
          value={paraValorDeDataInput(referencia)}
          onChange={(evento) => setReferencia(deValorDeDataInput(evento.target.value))}
          className="min-h-touch rounded-md border border-border bg-surface px-3 py-2"
        />
        <SeletorDeVisao visao={visao} onMudar={setVisao} />
      </div>
      {visao === 'dia' ? (
        <GradeDoDia salaId={salaId} dia={referencia} />
      ) : (
        <GradeDaSemana salaId={salaId} referencia={referencia} onVerDia={selecionarDia} />
      )}
    </div>
  );
}

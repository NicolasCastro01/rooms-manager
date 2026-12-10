'use client';

import { useEffect, useState } from 'react';
import { calcularDiasDaSemana, type JanelaAgenda } from '@/domain/agenda/janela-agenda';
import { buscarReservas, type ReservaResumo } from './agenda-api';
import { Alerta } from './alerta';
import { formatarData, formatarHora, inicioDaSemanaLocal } from './tempo-local';

type GradeDaSemanaProps = Readonly<{
  salaId: string;
  referencia: Date;
  onVerDia: (dia: Date) => void;
}>;

type DiaDaSemana = Readonly<{ janela: JanelaAgenda; reservas: ReservaResumo[] }>;
type EstadoDeCarga = 'carregando' | 'erro' | 'pronto';

async function buscarSemana(salaId: string, referencia: Date): Promise<DiaDaSemana[]> {
  const dias = calcularDiasDaSemana(inicioDaSemanaLocal(referencia));
  return Promise.all(
    dias.map(async (janela) => ({ janela, reservas: await buscarReservas(salaId, janela) })),
  );
}

type ColunaDoDiaProps = Readonly<{ dia: DiaDaSemana; onVerDia: (dia: Date) => void }>;

function ColunaDoDia({ dia, onVerDia }: ColunaDoDiaProps) {
  return (
    <li className="flex flex-col gap-2 rounded-md border border-border bg-surface p-3">
      <button
        type="button"
        onClick={() => onVerDia(dia.janela.inicio)}
        className="min-h-touch text-left text-sm font-medium hover:text-primary"
      >
        {formatarData(dia.janela.inicio)}
      </button>
      {dia.reservas.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sem reservas</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {dia.reservas.map((reserva) => (
            <li key={reserva.id} className="rounded-md bg-surface-muted px-2 py-1 text-sm">
              {formatarHora(new Date(reserva.inicio))} - {formatarHora(new Date(reserva.fim))}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function GradeDaSemana({ salaId, referencia, onVerDia }: GradeDaSemanaProps) {
  const [dias, setDias] = useState<DiaDaSemana[]>([]);
  const [estado, setEstado] = useState<EstadoDeCarga>('carregando');
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    setEstado('carregando');
    buscarSemana(salaId, referencia)
      .then((dados) => {
        setDias(dados);
        setEstado('pronto');
      })
      .catch(() => setEstado('erro'));
  }, [salaId, referencia, versao]);

  if (estado === 'carregando') {
    return <p className="text-muted-foreground">Carregando agenda...</p>;
  }
  if (estado === 'erro') {
    return (
      <div className="flex flex-col gap-2">
        <Alerta tipo="erro" texto="Nao foi possivel carregar a agenda." />
        <button
          type="button"
          onClick={() => setVersao((anterior) => anterior + 1)}
          className="min-h-touch self-start rounded-md border border-border bg-surface px-4 font-medium"
        >
          Tentar de novo
        </button>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-7">
      {dias.map((diaDaSemana) => (
        <ColunaDoDia
          key={diaDaSemana.janela.inicio.toISOString()}
          dia={diaDaSemana}
          onVerDia={onVerDia}
        />
      ))}
    </ul>
  );
}

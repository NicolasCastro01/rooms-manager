'use client';

import { useEffect, useState } from 'react';
import { mapearReservaParaCelula } from '@/domain/agenda/celula-da-grade';
import { calcularJanelaDoDia, type JanelaAgenda } from '@/domain/agenda/janela-agenda';
import { usarMensagemTemporizada } from '@/app/usar-mensagem-temporizada';
import { buscarReservas, reservarHorario, type ReservaResumo } from './agenda-api';
import { Alerta, type MensagemAlerta } from './alerta';
import { CelulaDeHora } from './celula-de-hora';
import { horaLocalDoDia } from './tempo-local';

const HORAS_DO_DIA = Array.from({ length: 24 }, (_, hora) => hora);
const UMA_HORA_EM_MS = 60 * 60 * 1000;

type GradeDoDiaProps = Readonly<{ salaId: string; dia: Date }>;
type EstadoDeCarga = 'carregando' | 'erro' | 'pronto';

function calcularHorasOcupadas(reservas: ReservaResumo[], janela: JanelaAgenda): Set<number> {
  const horas = new Set<number>();
  for (const reserva of reservas) {
    const celula = mapearReservaParaCelula(
      { id: reserva.id, intervalo: { inicio: new Date(reserva.inicio), fim: new Date(reserva.fim) } },
      janela,
    );
    if (!celula) {
      continue;
    }
    const primeiraHora = Math.floor(celula.inicioEmMinutos / 60);
    const ultimaHora = Math.ceil(celula.fimEmMinutos / 60);
    for (let hora = primeiraHora; hora < ultimaHora; hora += 1) {
      horas.add(hora);
    }
  }
  return horas;
}

export function GradeDoDia({ salaId, dia }: GradeDoDiaProps) {
  const [reservas, setReservas] = useState<ReservaResumo[]>([]);
  const [estado, setEstado] = useState<EstadoDeCarga>('carregando');
  const [mensagem, setMensagem] = useState<MensagemAlerta | null>(null);
  const [versao, setVersao] = useState(0);

  usarMensagemTemporizada(mensagem, setMensagem);

  useEffect(() => {
    setEstado('carregando');
    buscarReservas(salaId, calcularJanelaDoDia(dia))
      .then((dados) => {
        setReservas(dados);
        setEstado('pronto');
      })
      .catch(() => setEstado('erro'));
  }, [salaId, dia, versao]);

  async function reservarHora(hora: number): Promise<void> {
    const inicio = horaLocalDoDia(dia, hora);
    const fim = new Date(inicio.getTime() + UMA_HORA_EM_MS);
    const resultado = await reservarHorario(salaId, inicio, fim);
    if (!resultado.ok) {
      setMensagem({ tipo: 'erro', texto: resultado.error });
      return;
    }
    setMensagem({ tipo: 'sucesso', texto: 'Reserva confirmada.' });
    setVersao((anterior) => anterior + 1);
  }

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

  const ocupadas = calcularHorasOcupadas(reservas, calcularJanelaDoDia(dia));
  return (
    <div className="flex flex-col gap-2">
      {mensagem ? <Alerta tipo={mensagem.tipo} texto={mensagem.texto} /> : null}
      <ul className="flex flex-col gap-1">
        {HORAS_DO_DIA.map((hora) => (
          <CelulaDeHora
            key={hora}
            hora={hora}
            ocupada={ocupadas.has(hora)}
            onReservar={() => reservarHora(hora)}
          />
        ))}
      </ul>
    </div>
  );
}

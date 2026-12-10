import { NextResponse } from 'next/server';
import { lerSessaoAtual } from '@/app/sessao';
import { PermissaoNegadaError } from '@/domain/usuario/erros';
import { cancelarReserva } from '@/main/composition-root';

export const dynamic = 'force-dynamic';

type ContextoDeRota = Readonly<{ params: Promise<{ id: string }> }>;

export async function DELETE(_request: Request, contexto: ContextoDeRota): Promise<Response> {
  const sessao = await lerSessaoAtual();
  if (!sessao) {
    return NextResponse.json({ error: 'sessao invalida' }, { status: 401 });
  }

  const { id } = await contexto.params;
  try {
    const reserva = await cancelarReserva({ reservaId: id, usuarioId: sessao.usuarioId });
    return NextResponse.json({ id: reserva.id, canceladaEm: reserva.canceladaEm });
  } catch (erro) {
    if (erro instanceof PermissaoNegadaError) {
      return NextResponse.json(
        { error: 'voce nao tem permissao para cancelar esta reserva' },
        { status: 403 },
      );
    }
    throw erro;
  }
}

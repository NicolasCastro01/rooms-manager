export type MensagemAlerta = Readonly<{ tipo: 'erro' | 'sucesso'; texto: string }>;

export function Alerta({ tipo, texto }: MensagemAlerta) {
  return (
    <p
      role={tipo === 'erro' ? 'alert' : 'status'}
      className={
        tipo === 'erro'
          ? 'rounded-md border border-danger bg-surface px-3 py-2 text-sm text-danger'
          : 'rounded-md border border-success bg-surface px-3 py-2 text-sm text-success'
      }
    >
      {tipo === 'erro' ? 'Erro: ' : 'Sucesso: '}
      {texto}
    </p>
  );
}

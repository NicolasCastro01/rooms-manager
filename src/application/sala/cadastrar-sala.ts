import { NovaSala } from '@/domain/sala/nova-sala';
import type { RepositorioDeSalas } from '@/domain/sala/ports/repositorio-de-salas';
import type { Sala } from '@/domain/sala/sala';
import { PermissaoNegadaError } from '@/domain/usuario/erros';
import type { Papel } from '@/domain/usuario/papel';

const PAPEL_COM_PERMISSAO: Papel = 'admin';

export type EntradaCadastrarSala = Readonly<{
  papel: Papel;
  nome: string;
  capacidade: number;
}>;

export class CadastrarSala {
  constructor(private readonly repositorio: RepositorioDeSalas) {}

  async execute(entrada: EntradaCadastrarSala): Promise<Sala> {
    if (entrada.papel !== PAPEL_COM_PERMISSAO) {
      throw new PermissaoNegadaError();
    }
    const novaSala = new NovaSala(entrada.nome, entrada.capacidade);
    return this.repositorio.criar({ nome: novaSala.nome, capacidade: novaSala.capacidade });
  }
}

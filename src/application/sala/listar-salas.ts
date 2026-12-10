import type { RepositorioDeSalas } from '@/domain/sala/ports/repositorio-de-salas';
import type { Sala } from '@/domain/sala/sala';

export class ListarSalas {
  constructor(private readonly repositorio: RepositorioDeSalas) {}

  async execute(): Promise<Sala[]> {
    return this.repositorio.listarTodas();
  }
}

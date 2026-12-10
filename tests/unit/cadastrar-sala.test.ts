import { describe, expect, it } from 'vitest';
import { CadastrarSala } from '@/application/sala/cadastrar-sala';
import { CapacidadeDeSalaInvalidaError, NomeDeSalaInvalidoError } from '@/domain/sala/erros';
import type { DadosNovaSala, RepositorioDeSalas } from '@/domain/sala/ports/repositorio-de-salas';
import type { Sala } from '@/domain/sala/sala';
import { PermissaoNegadaError } from '@/domain/usuario/erros';

class RepositorioDeSalasFake implements RepositorioDeSalas {
  private readonly salas: Sala[] = [];

  async criar(dados: DadosNovaSala): Promise<Sala> {
    const sala: Sala = { id: `sala-${this.salas.length + 1}`, nome: dados.nome, capacidade: dados.capacidade };
    this.salas.push(sala);
    return sala;
  }

  async listarTodas(): Promise<Sala[]> {
    return this.salas;
  }
}

describe('CadastrarSala', () => {
  it('cadastra a sala quando o admin informa nome e capacidade validos', async () => {
    const repositorio = new RepositorioDeSalasFake();
    const cadastrarSala = new CadastrarSala(repositorio);

    const sala = await cadastrarSala.execute({ papel: 'admin', nome: 'Sala A', capacidade: 4 });

    expect(sala).toEqual({ id: 'sala-1', nome: 'Sala A', capacidade: 4 });
    expect(await repositorio.listarTodas()).toEqual([sala]);
  });

  it('rejeita nome vazio sem persistir nada', async () => {
    const repositorio = new RepositorioDeSalasFake();
    const cadastrarSala = new CadastrarSala(repositorio);

    await expect(
      cadastrarSala.execute({ papel: 'admin', nome: '   ', capacidade: 4 }),
    ).rejects.toBeInstanceOf(NomeDeSalaInvalidoError);
    expect(await repositorio.listarTodas()).toEqual([]);
  });

  it('rejeita capacidade menor ou igual a zero sem persistir nada', async () => {
    const repositorio = new RepositorioDeSalasFake();
    const cadastrarSala = new CadastrarSala(repositorio);

    await expect(
      cadastrarSala.execute({ papel: 'admin', nome: 'Sala A', capacidade: 0 }),
    ).rejects.toBeInstanceOf(CapacidadeDeSalaInvalidaError);
    expect(await repositorio.listarTodas()).toEqual([]);
  });

  it('bloqueia usuario comum por falta de permissao sem persistir nada', async () => {
    const repositorio = new RepositorioDeSalasFake();
    const cadastrarSala = new CadastrarSala(repositorio);

    await expect(
      cadastrarSala.execute({ papel: 'usuario', nome: 'Sala A', capacidade: 4 }),
    ).rejects.toBeInstanceOf(PermissaoNegadaError);
    expect(await repositorio.listarTodas()).toEqual([]);
  });
});

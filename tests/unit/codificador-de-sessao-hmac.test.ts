import { describe, expect, it } from 'vitest';
import { CodificadorDeSessaoHmac } from '@/infrastructure/sessao/codificador-de-sessao-hmac';

describe('CodificadorDeSessaoHmac', () => {
  it('decodifica a sessao codificada com o mesmo segredo', () => {
    const codificador = new CodificadorDeSessaoHmac('segredo-de-teste');
    const token = codificador.codificar({ usuarioId: 'usuario-1', papel: 'admin' });

    expect(codificador.decodificar(token)).toEqual({ usuarioId: 'usuario-1', papel: 'admin' });
  });

  it('rejeita um token assinado com outro segredo', () => {
    const token = new CodificadorDeSessaoHmac('segredo-a').codificar({
      usuarioId: 'usuario-1',
      papel: 'admin',
    });

    expect(new CodificadorDeSessaoHmac('segredo-b').decodificar(token)).toBeNull();
  });

  it('rejeita um token adulterado', () => {
    const codificador = new CodificadorDeSessaoHmac('segredo-de-teste');
    const token = codificador.codificar({ usuarioId: 'usuario-1', papel: 'usuario' });
    const ultimoCaractere = token.endsWith('a') ? 'b' : 'a';
    const adulterado = `${token.slice(0, -1)}${ultimoCaractere}`;

    expect(codificador.decodificar(adulterado)).toBeNull();
  });

  it('rejeita um token sem o separador esperado', () => {
    const codificador = new CodificadorDeSessaoHmac('segredo-de-teste');

    expect(codificador.decodificar('token-invalido')).toBeNull();
  });
});

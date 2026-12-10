import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { GeradorDeHashDeSenha } from '@/domain/usuario/ports/gerador-de-hash-de-senha';
import type { VerificadorDeSenha } from '@/domain/usuario/ports/verificador-de-senha';

const scryptAsync = promisify(scrypt);
const TAMANHO_SALT_EM_BYTES = 16;
const TAMANHO_DERIVADO_EM_BYTES = 64;
const SEPARADOR = ':';

export class HashDeSenhaScrypt implements GeradorDeHashDeSenha, VerificadorDeSenha {
  async gerar(senha: string): Promise<string> {
    const salt = randomBytes(TAMANHO_SALT_EM_BYTES).toString('hex');
    const derivado = await this.derivar(senha, salt);
    return `${salt}${SEPARADOR}${derivado.toString('hex')}`;
  }

  async conferir(senha: string, hash: string): Promise<boolean> {
    const [salt, derivadoEsperadoHex] = hash.split(SEPARADOR);
    if (!salt || !derivadoEsperadoHex) {
      return false;
    }
    const derivado = await this.derivar(senha, salt);
    const derivadoEsperado = Buffer.from(derivadoEsperadoHex, 'hex');
    return (
      derivado.length === derivadoEsperado.length && timingSafeEqual(derivado, derivadoEsperado)
    );
  }

  private derivar(senha: string, salt: string): Promise<Buffer> {
    return scryptAsync(senha, salt, TAMANHO_DERIVADO_EM_BYTES) as Promise<Buffer>;
  }
}

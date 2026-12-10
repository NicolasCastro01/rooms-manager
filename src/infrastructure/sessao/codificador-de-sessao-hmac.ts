import { createHmac, timingSafeEqual } from 'node:crypto';
import type { CodificadorDeSessao } from '@/domain/usuario/ports/codificador-de-sessao';
import type { Sessao } from '@/domain/usuario/sessao';

const SEPARADOR = '.';

export class CodificadorDeSessaoHmac implements CodificadorDeSessao {
  constructor(private readonly segredo: string) {}

  codificar(sessao: Sessao): string {
    const carga = Buffer.from(JSON.stringify(sessao)).toString('base64url');
    return `${carga}${SEPARADOR}${this.assinar(carga)}`;
  }

  decodificar(token: string): Sessao | null {
    const [carga, assinatura] = token.split(SEPARADOR);
    if (!carga || !assinatura || !this.assinaturaValida(carga, assinatura)) {
      return null;
    }
    return this.lerCarga(carga);
  }

  private assinaturaValida(carga: string, assinatura: string): boolean {
    const esperada = Buffer.from(this.assinar(carga));
    const recebida = Buffer.from(assinatura);
    return esperada.length === recebida.length && timingSafeEqual(esperada, recebida);
  }

  private lerCarga(carga: string): Sessao | null {
    try {
      return JSON.parse(Buffer.from(carga, 'base64url').toString()) as Sessao;
    } catch {
      return null;
    }
  }

  private assinar(carga: string): string {
    return createHmac('sha256', this.segredo).update(carga).digest('base64url');
  }
}

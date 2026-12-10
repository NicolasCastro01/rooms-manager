import { describe, expect, it } from 'vitest';
import { HashDeSenhaScrypt } from '@/infrastructure/senha/hash-de-senha-scrypt';

describe('HashDeSenhaScrypt', () => {
  it('confere uma senha contra o hash gerado para ela', async () => {
    const hashDeSenha = new HashDeSenhaScrypt();
    const hash = await hashDeSenha.gerar('senha-correta');

    await expect(hashDeSenha.conferir('senha-correta', hash)).resolves.toBe(true);
  });

  it('rejeita uma senha errada contra o hash', async () => {
    const hashDeSenha = new HashDeSenhaScrypt();
    const hash = await hashDeSenha.gerar('senha-correta');

    await expect(hashDeSenha.conferir('senha-errada', hash)).resolves.toBe(false);
  });
});

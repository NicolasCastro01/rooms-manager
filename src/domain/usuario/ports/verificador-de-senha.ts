export interface VerificadorDeSenha {
  conferir(senha: string, hash: string): Promise<boolean>;
}

export interface GeradorDeHashDeSenha {
  gerar(senha: string): Promise<string>;
}

export class CredenciaisInvalidasError extends Error {
  constructor() {
    super('e-mail ou senha invalidos');
    this.name = 'CredenciaisInvalidasError';
  }
}

export class PermissaoNegadaError extends Error {
  constructor() {
    super('usuario nao tem permissao para esta acao');
    this.name = 'PermissaoNegadaError';
  }
}

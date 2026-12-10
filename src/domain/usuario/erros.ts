export class CredenciaisInvalidasError extends Error {
  constructor() {
    super('e-mail ou senha invalidos');
    this.name = 'CredenciaisInvalidasError';
  }
}

// Erro esperado (IA fora do ar, limite de uso, chave ausente...).
// A mensagem é mostrada ao usuário; o status vira o código HTTP da rota.
export class ServiceError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ServiceError";
    this.status = status;
  }
}

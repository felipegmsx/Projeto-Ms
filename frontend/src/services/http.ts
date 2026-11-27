import axios from 'axios';

interface ErroResposta {
  mensagem?: string;
  erros?: Record<string, string[]>;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly erros?: ErroResposta['erros'],
  ) {
    super(message);
  }
}

export const apiHttp = axios.create({baseURL: '/api'});

apiHttp.interceptors.response.use(undefined, (error: unknown) => {
  if (!axios.isCancel(error) && axios.isAxiosError<ErroResposta>(error)) {
    const resposta = error.response;
    if (!resposta) {
      throw new ApiError(0, 'Não foi possível conectar ao servidor. Tente novamente.');
    }
    throw new ApiError(
      resposta.status,
      resposta.data?.mensagem ?? 'Não foi possível concluir a solicitação.',
      resposta.data?.erros,
    );
  }
  throw error;
});

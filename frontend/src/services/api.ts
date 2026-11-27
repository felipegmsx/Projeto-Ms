import type { ReservaCatalogo, ReservaConfirmada, ReservaHorarios, ReservaInput } from '../types';

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch('/api/reserva' + path, options);
  } catch (error) {
    if (options?.signal?.aborted) throw error;
    throw new ApiError(0, 'Não foi possível conectar. Tente novamente.');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || payload === null) {
    const message = typeof payload?.mensagem === 'string' ? payload.mensagem : 'Não foi possível concluir a operação.';
    throw new ApiError(response.status, message);
  }
  return payload as T;
}

export const reservaApi = {
  catalogo(signal: AbortSignal) {
    return request<ReservaCatalogo>('/catalogo', { signal });
  },
  horarios(dados: Pick<ReservaInput, 'data' | 'barbeiroId' | 'servicoIds'>, signal: AbortSignal) {
    const params = new URLSearchParams({
      data: dados.data,
      barbeiroId: String(dados.barbeiroId),
      servicoIds: dados.servicoIds.join(','),
    });
    return request<ReservaHorarios>('/horarios?' + params.toString(), { signal });
  },
  confirmar(reserva: ReservaInput) {
    return request<ReservaConfirmada>('', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reserva),
    });
  },
};
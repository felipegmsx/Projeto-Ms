import {lerSessao} from '../admin/sessao';
import type {ReservaCatalogo, ReservaConfirmada, ReservaHorarios, ReservaInput} from '../types';
import {apiHttp} from './http';

export {ApiError} from './http';

export const reservaApi = {
  async catalogo(signal?: AbortSignal) {
    const resposta = await apiHttp.get<ReservaCatalogo>('/reserva/catalogo', {signal});
    return resposta.data;
  },

  async horarios(dados: {data: string; barbeiroId: number; servicoIds: number[]}, signal?: AbortSignal) {
    const params = {
      data: dados.data,
      barbeiroId: dados.barbeiroId,
      servicoIds: dados.servicoIds.join(','),
    };
    const resposta = await apiHttp.get<ReservaHorarios>('/reserva/horarios', {params, signal});
    return resposta.data;
  },

  async confirmar(reserva: ReservaInput) {
    const sessao = lerSessao();
    const headers = sessao?.perfil === 'CLIENTE' ? {Authorization: 'Bearer ' + sessao.token} : undefined;
    const resposta = await apiHttp.post<ReservaConfirmada>('/reserva', reserva, {headers});
    return resposta.data;
  },
};

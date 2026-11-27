import type {AgendamentoDoCliente, CadastroInput, LoginInput, Sessao} from '@ms-barbearia/shared';
import {apiHttp, ApiError} from '../services/http';

type Recurso = 'clientes' | 'barbeiros' | 'servicos' | 'agendamentos';

function autorizacao(token: string) {
  return {Authorization: 'Bearer ' + token};
}

export const apiEquipe = {
  async entrar(dados: LoginInput) {
    const {data} = await apiHttp.post<Sessao>('/auth/login', dados);
    return data;
  },

  async cadastrar(dados: CadastroInput) {
    await apiHttp.post('/auth/cadastro', dados);
  },

  async listarMeusAgendamentos(token: string, signal: AbortSignal) {
    const {data} = await apiHttp.get<AgendamentoDoCliente[]>('/minha-conta/agendamentos', {
      headers: autorizacao(token), signal,
    });
    return data;
  },

  async listar<T>(recurso: Recurso, token: string, signal: AbortSignal) {
    const {data} = await apiHttp.get<T[]>('/' + recurso, {
      headers: autorizacao(token), signal,
    });
    return data;
  },

  async salvar<T>(recurso: Recurso, token: string, dados: unknown, id?: number) {
    const config = {headers: autorizacao(token)};
    const resposta = id === undefined
      ? await apiHttp.post<T>('/' + recurso, dados, config)
      : await apiHttp.put<T>('/' + recurso + '/' + id, dados, config);
    return resposta.data;
  },

  async remover(recurso: Recurso, token: string, id: number) {
    await apiHttp.delete('/' + recurso + '/' + id, {headers: autorizacao(token)});
  },
};

export function mensagensEquipe(erro: unknown) {
  if (erro instanceof ApiError) {
    const campos = Object.values(erro.erros ?? {}).flat();
    return campos.length ? campos : [erro.message];
  }

  return [erro instanceof Error ? erro.message : 'Ocorreu um erro. Tente novamente.'];
}

export function sessaoExpirada(erro: unknown) {
  return erro instanceof ApiError && erro.status === 401;
}

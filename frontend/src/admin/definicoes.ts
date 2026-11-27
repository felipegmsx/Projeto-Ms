import {
  agendamentoSchema, barbeiroSchema, clienteSchema, servicoSchema,
} from '@ms-barbearia/shared';
import type {Agendamento, Barbeiro, Cliente, Servico, StatusAgendamento} from '@ms-barbearia/shared';
import {formatarDuracao, reais} from '../lib/format';
import {apiEquipe} from './apiEquipe';

type Opcao = {valor: string; texto: string};
export type Opcoes = Record<string, Opcao[]>;
type Valor = string | number | boolean | null | undefined;

type Campo<T> = {
  nome: string;
  rotulo: string;
  valor: (item: T) => Valor;
  obrigatorio?: boolean;
} & (
  | {tipo: 'text' | 'tel' | 'email' | 'date' | 'time' | 'checkbox'}
  | {tipo: 'number'; passo: number}
  | {tipo: 'select'; opcoes?: Opcao[]; inicial?: string}
);

type Validacao =
  | {success: true; data: unknown}
  | {success: false; error: {issues: readonly {message: string}[]}};

export type DefinicaoCrud<T> = {
  recurso: 'clientes' | 'barbeiros' | 'servicos' | 'agendamentos';
  titulo: string;
  novo: string;
  nome: (item: T) => string;
  colunas: {titulo: string; valor: (item: T) => string}[];
  campos: Campo<T>[];
  schema: {safeParse: (dados: unknown) => Validacao};
  carregarOpcoes?: (token: string, signal: AbortSignal) => Promise<Opcoes>;
  avisoEdicao?: (item: T) => string | undefined;
};

export const clientes: DefinicaoCrud<Cliente> = {
  recurso: 'clientes',
  titulo: 'Clientes',
  novo: 'Novo cliente',
  nome: (item) => item.nome,
  colunas: [
    {titulo: 'Nome', valor: (item) => item.nome},
    {titulo: 'Telefone', valor: (item) => item.telefone},
    {titulo: 'E-mail', valor: (item) => item.email ?? '—'},
  ],
  campos: [
    {nome: 'nome', rotulo: 'Nome', tipo: 'text', valor: (item) => item.nome, obrigatorio: true},
    {nome: 'telefone', rotulo: 'Telefone com DDD', tipo: 'tel', valor: (item) => item.telefone, obrigatorio: true},
    {nome: 'email', rotulo: 'E-mail (opcional)', tipo: 'email', valor: (item) => item.email},
  ],
  schema: clienteSchema,
};

export const barbeiros: DefinicaoCrud<Barbeiro> = {
  recurso: 'barbeiros',
  titulo: 'Barbeiros',
  novo: 'Novo barbeiro',
  nome: (item) => item.nome,
  colunas: [
    {titulo: 'Nome', valor: (item) => item.nome},
    {titulo: 'Especialidade', valor: (item) => item.especialidade},
    {titulo: 'Reservas pelo site', valor: (item) => item.aceitaReservasOnline ? 'Aceita' : 'Desativadas'},
  ],
  campos: [
    {nome: 'nome', rotulo: 'Nome', tipo: 'text', valor: (item) => item.nome, obrigatorio: true},
    {nome: 'especialidade', rotulo: 'Especialidade', tipo: 'text', valor: (item) => item.especialidade, obrigatorio: true},
    {
      nome: 'aceitaReservasOnline',
      rotulo: 'Aceita reservas pelo site',
      tipo: 'checkbox',
      valor: (item) => item.aceitaReservasOnline,
    },
  ],
  schema: barbeiroSchema,
};

export const servicos: DefinicaoCrud<Servico> = {
  recurso: 'servicos',
  titulo: 'Serviços',
  novo: 'Novo serviço',
  nome: (item) => item.nome,
  colunas: [
    {titulo: 'Nome', valor: (item) => item.nome},
    {titulo: 'Descrição', valor: (item) => item.descricao},
    {titulo: 'Preço', valor: (item) => reais(item.preco)},
    {titulo: 'Duração', valor: (item) => formatarDuracao(item.duracao)},
  ],
  campos: [
    {nome: 'nome', rotulo: 'Nome', tipo: 'text', valor: (item) => item.nome, obrigatorio: true},
    {nome: 'descricao', rotulo: 'Descrição', tipo: 'text', valor: (item) => item.descricao, obrigatorio: true},
    {nome: 'preco', rotulo: 'Preço (R$)', tipo: 'number', passo: 0.01, valor: (item) => item.preco, obrigatorio: true},
    {nome: 'duracao', rotulo: 'Duração em minutos', tipo: 'number', passo: 1, valor: (item) => item.duracao, obrigatorio: true},
  ],
  schema: servicoSchema,
};

export const statusAgenda: Record<StatusAgendamento, string> = {
  AGENDADO: 'Agendado',
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
};

function opcoesPeloNome(lista: {id: number; nome: string}[]): Opcao[] {
  return lista.map((item) => ({valor: String(item.id), texto: item.nome}));
}

export const agendamentos: DefinicaoCrud<Agendamento> = {
  recurso: 'agendamentos',
  titulo: 'Agendamentos',
  novo: 'Novo agendamento',
  nome: (item) => item.cliente.nome + ' às ' + item.hora,
  colunas: [
    {titulo: 'Cliente', valor: (item) => item.cliente.nome},
    {titulo: 'Barbeiro', valor: (item) => item.barbeiro.nome},
    {titulo: 'Serviços', valor: (item) => item.servicos.map(({nome}) => nome).join(', ')},
    {titulo: 'Data e hora', valor: (item) => item.data.split('-').reverse().join('/') + ' · ' + item.hora},
    {titulo: 'Situação', valor: (item) => statusAgenda[item.status]},
  ],
  campos: [
    {nome: 'clienteId', rotulo: 'Cliente', tipo: 'select', valor: (item) => item.clienteId, obrigatorio: true},
    {nome: 'barbeiroId', rotulo: 'Barbeiro', tipo: 'select', valor: (item) => item.barbeiroId, obrigatorio: true},
    {nome: 'servicoId', rotulo: 'Serviço principal', tipo: 'select', valor: (item) => item.servicoId, obrigatorio: true},
    {nome: 'data', rotulo: 'Data', tipo: 'date', valor: (item) => item.data, obrigatorio: true},
    {nome: 'hora', rotulo: 'Horário', tipo: 'time', valor: (item) => item.hora, obrigatorio: true},
    {
      nome: 'status',
      rotulo: 'Situação',
      tipo: 'select',
      valor: (item) => item.status,
      inicial: 'AGENDADO',
      opcoes: Object.entries(statusAgenda).map(([valor, texto]) => ({valor, texto})),
    },
  ],
  schema: agendamentoSchema,
  avisoEdicao: (item) => item.servicos.length > 1
    ? 'Este agendamento inclui vários serviços. Alterar o serviço principal substitui todos os serviços desta reserva.'
    : undefined,
  async carregarOpcoes(token, signal) {
    const [clientes, barbeiros, servicos] = await Promise.all([
      apiEquipe.listar<Cliente>('clientes', token, signal),
      apiEquipe.listar<Barbeiro>('barbeiros', token, signal),
      apiEquipe.listar<Servico>('servicos', token, signal),
    ]);

    return {
      clienteId: opcoesPeloNome(clientes),
      barbeiroId: opcoesPeloNome(barbeiros),
      servicoId: opcoesPeloNome(servicos),
    };
  },
};

import type {Agendamento, AgendamentoDoCliente, AgendamentoInput} from "@ms-barbearia/shared";
import {Prisma} from "@prisma/client";
import {prisma} from "../config/prisma.js";
import {ErroHttp} from "../middlewares/erroHttp.js";
import {
  agendamentosRepository, type AgendamentoComRelacionamentos, type AgendamentoComServicos,
} from "../repositories/agendamentos.repository.js";
import {catalogoRepository} from "../repositories/catalogo.repository.js";
import {clientesRepository} from "../repositories/clientes.repository.js";
import {formatarHorario, minutosDesdeMeiaNoite} from "../utils/horario.js";
import {formatarBarbeiro, formatarServico} from "./catalogo.service.js";

function formatarAgendamentoDaConta(registro: AgendamentoComServicos): AgendamentoDoCliente {
  const servicos = registro.itens.length > 0
    ? registro.itens.map((item) => formatarServico({
      ...item.servico,
      precoCentavos: item.precoCentavos,
      duracao: item.duracao,
    }))
    : [formatarServico(registro.servico)];

  return {
    id: registro.id,
    data: registro.data,
    hora: registro.hora,
    status: registro.status,
    barbeiro: formatarBarbeiro(registro.barbeiro),
    servicos,
  };
}

function formatarAgendamento(registro: AgendamentoComRelacionamentos): Agendamento {
  return {
    ...formatarAgendamentoDaConta(registro),
    clienteId: registro.clienteId,
    barbeiroId: registro.barbeiroId,
    servicoId: registro.servicoId,
    cliente: registro.cliente,
    servico: formatarServico(registro.servico),
  };
}

export async function validarConflitoAgenda(
  agenda: {barbeiroId: number; data: string},
  intervalo: {inicio: number; fim: number},
  banco: Prisma.TransactionClient,
  idAtual?: number,
) {
  const conflito = await agendamentosRepository.buscarConflito(agenda, intervalo, banco, idAtual);
  if (conflito) {
    throw new ErroHttp(
      409,
      "Este barbeiro já tem um atendimento das " + conflito.hora + " às "
        + formatarHorario(conflito.fimMinutos) + ".",
    );
  }
}

// O isolamento serializável evita que reservas simultâneas ocupem o mesmo horário.
export async function alterarAgenda<T>(gravar: (banco: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      return await prisma.$transaction(gravar, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (erro) {
      if (!(erro instanceof Prisma.PrismaClientKnownRequestError) || erro.code !== "P2034") {
        throw erro;
      }
    }
  }
  throw new ErroHttp(409, "A agenda foi alterada agora. Consulte o horário e tente novamente.");
}

async function salvar(input: AgendamentoInput, id?: number): Promise<Agendamento> {
  const registro = await alterarAgenda(async (banco) => {
    const existente = id === undefined ? null : await agendamentosRepository.buscar(id, banco);
    if (id !== undefined && !existente) throw new ErroHttp(404, "Agendamento não encontrado.");

    const [cliente, barbeiro, servico] = await Promise.all([
      clientesRepository.buscar(input.clienteId, banco),
      catalogoRepository.buscarBarbeiro(input.barbeiroId, banco),
      catalogoRepository.buscarServico(input.servicoId, banco),
    ]);
    if (!cliente) throw new ErroHttp(404, "Cliente não encontrado.");
    if (!barbeiro) throw new ErroHttp(404, "Barbeiro não encontrado.");
    if (!servico) throw new ErroHttp(404, "Serviço não encontrado.");

    const inicio = minutosDesdeMeiaNoite(input.hora);
    const trocouServico = existente !== null && existente.servicoId !== input.servicoId;
    const itensAtuais = trocouServico ? [] : existente?.itens ?? [];
    const duracao = itensAtuais.length
      ? itensAtuais.reduce((total, item) => total + item.duracao, 0)
      : servico.duracao;
    const fim = inicio + duracao;
    if (fim > 24 * 60) throw new ErroHttp(400, "O atendimento deve terminar no mesmo dia.");

    const status = input.status ?? existente?.status ?? "AGENDADO";
    if (status !== "CANCELADO") {
      await validarConflitoAgenda(input, {inicio, fim}, banco, id);
    }

    const dados = {...input, status, fimMinutos: fim};
    return id === undefined
      ? agendamentosRepository.criar(dados, banco)
      : agendamentosRepository.atualizar(id, {
        ...dados,
        ...(trocouServico && existente?.itens.length ? {itens: {deleteMany: {}}} : {}),
      }, banco);
  });
  return formatarAgendamento(registro);
}

export const agendamentosService = {
  async listar(data?: string) {
    const registros = await agendamentosRepository.listar(data);
    return registros.map(formatarAgendamento);
  },
  async listarDaConta(contaClienteId: number) {
    const registros = await agendamentosRepository.listarDaConta(contaClienteId);
    return registros.map(formatarAgendamentoDaConta);
  },
  async buscar(id: number) {
    const registro = await agendamentosRepository.buscar(id);
    if (!registro) throw new ErroHttp(404, "Agendamento não encontrado.");
    return formatarAgendamento(registro);
  },
  criar: salvar,
  atualizar(id: number, input: AgendamentoInput) {
    return salvar(input, id);
  },
  remover: agendamentosRepository.remover,
};

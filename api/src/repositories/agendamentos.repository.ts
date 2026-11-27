import {Prisma} from "@prisma/client";
import {prisma} from "../config/prisma.js";
import {formatarHorario} from "../utils/horario.js";

const relacionamentosDaConta = {
  barbeiro: true,
  servico: true,
  itens: {orderBy: {ordem: "asc"}, include: {servico: true}},
} satisfies Prisma.AgendamentoInclude;

const relacionamentos = {
  ...relacionamentosDaConta,
  cliente: true,
} satisfies Prisma.AgendamentoInclude;

export type AgendamentoComServicos = Prisma.AgendamentoGetPayload<{
  include: typeof relacionamentosDaConta;
}>;

export type AgendamentoComRelacionamentos = Prisma.AgendamentoGetPayload<{
  include: typeof relacionamentos;
}>;

export const agendamentosRepository = {
  listar(data?: string) {
    return prisma.agendamento.findMany({
      where: data ? {data} : {},
      orderBy: [{data: "asc"}, {hora: "asc"}, {id: "asc"}],
      include: relacionamentos,
    });
  },
  listarDaConta(contaClienteId: number) {
    return prisma.agendamento.findMany({
      where: {contaClienteId},
      orderBy: [{data: "desc"}, {hora: "desc"}, {id: "desc"}],
      include: relacionamentosDaConta,
    });
  },
  buscar(id: number, banco: Prisma.TransactionClient = prisma) {
    return banco.agendamento.findUnique({
      where: {id},
      include: relacionamentos,
    });
  },
  listarOcupados({barbeiroId, data}: {barbeiroId: number; data: string}) {
    return prisma.agendamento.findMany({
      where: {barbeiroId, data, status: {not: "CANCELADO"}},
      select: {hora: true, fimMinutos: true},
    });
  },
  buscarConflito(
    agenda: {barbeiroId: number; data: string},
    intervalo: {inicio: number; fim: number},
    banco: Prisma.TransactionClient,
    idAtual?: number,
  ) {
    return banco.agendamento.findFirst({
      where: {
        barbeiroId: agenda.barbeiroId,
        data: agenda.data,
        status: {not: "CANCELADO"},
        hora: {lt: formatarHorario(intervalo.fim)},
        fimMinutos: {gt: intervalo.inicio},
        ...(idAtual === undefined ? {} : {id: {not: idAtual}}),
      },
      select: {id: true, hora: true, fimMinutos: true},
    });
  },
  criar(data: Prisma.AgendamentoUncheckedCreateInput, banco: Prisma.TransactionClient) {
    return banco.agendamento.create({data, include: relacionamentos});
  },
  atualizar(
    id: number,
    data: Prisma.AgendamentoUncheckedUpdateInput,
    banco: Prisma.TransactionClient,
  ) {
    return banco.agendamento.update({where: {id}, data, include: relacionamentos});
  },
  remover(id: number) {
    return prisma.agendamento.delete({where: {id}});
  },
};

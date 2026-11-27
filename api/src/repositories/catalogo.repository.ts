import type {Prisma} from "@prisma/client";
import {prisma} from "../config/prisma.js";

export const catalogoRepository = {
  listarBarbeiros() {
    return prisma.barbeiro.findMany({orderBy: {id: "asc"}});
  },
  listarBarbeirosOnline() {
    return prisma.barbeiro.findMany({
      where: {aceitaReservasOnline: true},
      orderBy: {id: "asc"},
    });
  },
  listarServicos() {
    return prisma.servico.findMany({orderBy: {id: "asc"}});
  },
  buscarBarbeiro(id: number, banco: Prisma.TransactionClient = prisma) {
    return banco.barbeiro.findUnique({where: {id}});
  },
  criarBarbeiro(data: Prisma.BarbeiroCreateInput) {
    return prisma.barbeiro.create({data});
  },
  atualizarBarbeiro(id: number, data: Prisma.BarbeiroUpdateInput) {
    return prisma.barbeiro.update({where: {id}, data});
  },
  removerBarbeiro(id: number) {
    return prisma.barbeiro.delete({where: {id}});
  },
  buscarServicos(ids: number[], banco: Prisma.TransactionClient) {
    return banco.servico.findMany({where: {id: {in: ids}}});
  },
  buscarServico(id: number, banco: Prisma.TransactionClient = prisma) {
    return banco.servico.findUnique({where: {id}});
  },
  criarServico(data: Prisma.ServicoCreateInput) {
    return prisma.servico.create({data});
  },
  atualizarServico(id: number, data: Prisma.ServicoUpdateInput) {
    return prisma.servico.update({where: {id}, data});
  },
  removerServico(id: number) {
    return prisma.servico.delete({where: {id}});
  },
};

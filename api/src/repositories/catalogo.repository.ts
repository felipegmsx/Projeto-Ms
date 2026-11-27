import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";

export const catalogoRepository = {
  listarBarbeiros() {
    return prisma.barbeiro.findMany({ orderBy: { id: "asc" } });
  },
  listarBarbeirosOnline() {
    return prisma.barbeiro.findMany({
      where: { aceitaReservasOnline: true },
      orderBy: { id: "asc" },
    });
  },
  listarServicos() {
    return prisma.servico.findMany({ orderBy: { id: "asc" } });
  },
  buscarBarbeiro(id: number, banco: Prisma.TransactionClient) {
    return banco.barbeiro.findUnique({ where: { id } });
  },
  buscarServicos(ids: number[], banco: Prisma.TransactionClient) {
    return banco.servico.findMany({ where: { id: { in: ids } } });
  },
  buscarServico(id: number, banco: Prisma.TransactionClient) {
    return banco.servico.findUnique({ where: { id } });
  },
};

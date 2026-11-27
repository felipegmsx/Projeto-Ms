import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";

export const clientesRepository = {
  listar() {
    return prisma.cliente.findMany({ orderBy: [{ nome: "asc" }, { id: "asc" }] });
  },
  buscar(id: number, banco: Prisma.TransactionClient = prisma) {
    return banco.cliente.findUnique({ where: { id } });
  },
  obterOuCriar(data: Prisma.ClienteCreateInput, banco: Prisma.TransactionClient) {
    return banco.cliente.upsert({
      where: { nome_telefone: { nome: data.nome, telefone: data.telefone } },
      create: data,
      update: { telefone: data.telefone },
    });
  },
  criar(data: Prisma.ClienteCreateInput) {
    return prisma.cliente.create({ data });
  },
  atualizar(id: number, data: Prisma.ClienteUpdateInput) {
    return prisma.cliente.update({ where: { id }, data });
  },
  remover(id: number) {
    return prisma.cliente.delete({ where: { id } });
  },
};

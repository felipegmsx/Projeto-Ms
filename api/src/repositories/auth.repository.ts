import type {Prisma} from "@prisma/client";
import {prisma} from "../config/prisma.js";

export const authRepository = {
  buscarAdministradorPorEmail(email: string) {
    return prisma.administrador.findUnique({where: {email}});
  },
  buscarClientePorEmail(email: string) {
    return prisma.contaCliente.findUnique({where: {email}});
  },
  criarCliente(data: Prisma.ContaClienteCreateInput) {
    return prisma.contaCliente.create({data, select: {id: true, nome: true, email: true}});
  },
};

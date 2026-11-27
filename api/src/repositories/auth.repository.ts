import { prisma } from "../config/prisma.js";

export const authRepository = {
  buscarPorEmail(email: string) {
    return prisma.administrador.findUnique({ where: { email } });
  },
};

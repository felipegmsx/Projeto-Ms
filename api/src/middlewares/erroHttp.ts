import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler } from "express";

export class ErroHttp extends Error {
  constructor(
    public readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

export const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
  if (erro instanceof ErroHttp) {
    res.status(erro.status).json({ mensagem: erro.message });
    return;
  }

  if (erro instanceof Prisma.PrismaClientKnownRequestError) {
    if (erro.code === "P2025") {
      res.status(404).json({ mensagem: "Registro não encontrado." });
      return;
    }
    if (erro.code === "P2002") {
      res.status(409).json({ mensagem: "Já existe um cadastro com esses dados." });
      return;
    }
    if (erro.code === "P2003") {
      res.status(409).json({ mensagem: "Este registro está vinculado a um agendamento." });
      return;
    }
  }

  if (erro?.type === "entity.parse.failed") {
    res.status(400).json({ mensagem: "O corpo deve ser enviado em JSON válido." });
    return;
  }
  if (erro?.type === "entity.too.large") {
    res.status(413).json({ mensagem: "O corpo da solicitação é grande demais." });
    return;
  }

  console.error(erro);
  res.status(500).json({ mensagem: "Não foi possível concluir a operação." });
};

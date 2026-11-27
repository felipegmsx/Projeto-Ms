import type { RequestHandler } from "express";
import { z } from "zod";

export function validarSchema(schema: z.ZodType): RequestHandler {
  return (req, res, next) => {
    const resultado = schema.safeParse(req.body);
    if (!resultado.success) {
      res.status(400).json({
        mensagem: resultado.error.issues[0]?.message ?? "Confira os dados informados.",
        erros: z.flattenError(resultado.error).fieldErrors,
      });
      return;
    }
    req.body = resultado.data;
    next();
  };
}

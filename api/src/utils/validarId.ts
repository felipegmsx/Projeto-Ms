import { z } from "zod";
import { ErroHttp } from "../middlewares/erroHttp.js";

const idSchema = z.string().regex(/^[1-9]\d*$/).transform(Number)
  .pipe(z.int().positive().max(2_147_483_647));

export function validarId(valor: unknown): number {
  const resultado = idSchema.safeParse(valor);
  if (!resultado.success) throw new ErroHttp(400, "Identificador inválido.");
  return resultado.data;
}

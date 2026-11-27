import { z } from "zod";

export const clienteSchema = z.object({
  nome: z.string().trim().min(3, "Informe um nome com pelo menos 3 caracteres.").max(100),
  telefone: z.string().trim().regex(
    /^[+\d()\s-]{10,20}$/,
    "Informe um telefone com DDD.",
  ).refine((telefone) => /^\d{10,11}$/.test(telefone.replace(/\D/g, "")), {
    message: "O telefone precisa ter 10 ou 11 dígitos, incluindo o DDD.",
  }),
  email: z.union([z.email("Informe um e-mail válido."), z.literal("")]).optional(),
});

export type ClienteInput = z.input<typeof clienteSchema>;

export interface Cliente {
  id: number;
  nome: string;
  telefone: string;
  email: string | null;
}

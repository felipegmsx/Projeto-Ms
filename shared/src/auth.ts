import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Informe um e-mail válido.")),
  senha: z.string().min(1, "Informe sua senha.").max(128),
});

export type LoginInput = z.input<typeof loginSchema>;

export interface Sessao {
  id: number;
  nome: string;
  email: string;
  token: string;
}

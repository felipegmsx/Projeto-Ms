import {z} from "zod";

export const EMAIL_ADMINISTRADOR = "msadmin@gmail.com";

export const perfilSchema = z.enum(["ADMIN", "CLIENTE"]);

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Informe um e-mail válido.")),
  senha: z.string().min(1, "Informe sua senha.").max(128),
});

export const cadastroSchema = z.object({
  nome: z.string().trim().min(3, "Informe um nome com pelo menos 3 caracteres.").max(100),
  email: loginSchema.shape.email,
  senha: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres.").max(72)
    .refine((senha) => new TextEncoder().encode(senha).length <= 72, "A senha deve ter até 72 bytes."),
});

export type CadastroInput = z.input<typeof cadastroSchema>;
export type LoginInput = z.input<typeof loginSchema>;
export type Perfil = z.infer<typeof perfilSchema>;

export interface Sessao {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
  token: string;
}

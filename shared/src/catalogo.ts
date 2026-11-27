import {z} from "zod";

export const barbeiroSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome do barbeiro.").max(100),
  especialidade: z.string().trim().min(2, "Informe uma especialidade.").max(160),
  aceitaReservasOnline: z.boolean().optional(),
});

export const servicoSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome do serviço.").max(100),
  descricao: z.string().trim().min(2, "Informe uma descrição.").max(500),
  preco: z.number().min(0, "O preço deve ser maior ou igual a zero.").max(21_474_836.47)
    .multipleOf(0.01, "Informe o preço com até duas casas decimais."),
  duracao: z.int("Informe a duração em minutos inteiros.").positive("A duração deve ser maior que zero.")
    .max(1440, "A duração não pode passar de 24 horas."),
});

export type BarbeiroInput = z.input<typeof barbeiroSchema>;
export type ServicoInput = z.input<typeof servicoSchema>;

export interface Barbeiro {
  id: number;
  nome: string;
  especialidade: string;
  aceitaReservasOnline?: boolean;
}

export interface Servico {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  duracao: number;
}

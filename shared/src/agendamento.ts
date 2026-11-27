import {z} from "zod";
import type {Barbeiro, Servico} from "./catalogo.js";
import type {Cliente} from "./cliente.js";

export const dataSchema = z.iso.date("Informe uma data válida no formato AAAA-MM-DD.");
export const horaSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe uma hora válida.");
export const statusAgendamentoSchema = z.enum(["AGENDADO", "CONCLUIDO", "CANCELADO"]);

export const agendamentoSchema = z.object({
  clienteId: z.int().positive("Selecione um cliente.").max(2_147_483_647),
  barbeiroId: z.int().positive("Selecione um barbeiro.").max(2_147_483_647),
  servicoId: z.int().positive("Selecione um serviço.").max(2_147_483_647),
  data: dataSchema,
  hora: horaSchema,
  status: statusAgendamentoSchema.optional(),
});

export type AgendamentoInput = z.input<typeof agendamentoSchema>;
export type StatusAgendamento = z.infer<typeof statusAgendamentoSchema>;

export interface AgendamentoDoCliente {
  id: number;
  data: string;
  hora: string;
  status: StatusAgendamento;
  barbeiro: Barbeiro;
  servicos: Servico[];
}

export interface Agendamento extends AgendamentoDoCliente {
  clienteId: number;
  barbeiroId: number;
  servicoId: number;
  cliente: Cliente;
  servico: Servico;
}

import { z } from "zod";
import { agendamentoSchema, dataSchema, horaSchema } from "./agendamento.js";
import type { Barbeiro, Servico } from "./catalogo.js";
import { clienteSchema } from "./cliente.js";

const servicoIdsSchema = z.array(agendamentoSchema.shape.servicoId)
  .min(1, "Selecione pelo menos um serviço.")
  .max(10, "Selecione no máximo dez serviços.")
  .refine((ids) => new Set(ids).size === ids.length, "Selecione cada serviço apenas uma vez.");

export const reservaSchema = z.strictObject({
  ...clienteSchema.shape,
  email: z.email("Informe um e-mail válido."),
  barbeiroId: agendamentoSchema.shape.barbeiroId,
  servicoIds: servicoIdsSchema,
  data: dataSchema,
  hora: horaSchema,
});

export const consultaHorariosSchema = z.object({
  barbeiroId: z.string().regex(/^\d+$/, "Selecione um barbeiro.")
    .transform(Number).pipe(agendamentoSchema.shape.barbeiroId),
  servicoIds: z.string().max(110).regex(/^\d+(,\d+)*$/, "Selecione pelo menos um serviço.")
    .transform((ids) => ids.split(",").map(Number)).pipe(servicoIdsSchema),
  data: dataSchema,
});

export type ReservaInput = z.input<typeof reservaSchema>;
export type ConsultaHorarios = z.output<typeof consultaHorariosSchema>;

export interface ReservaCatalogo {
  barbeiros: Barbeiro[];
  servicos: Servico[];
}

export interface ReservaHorarios {
  horarios: string[];
}

export interface ReservaConfirmada {
  id: number;
  data: string;
  hora: string;
  barbeiro: Barbeiro;
  servicos: Servico[];
  subtotal: number;
  pagamento: "SIMULADO";
}

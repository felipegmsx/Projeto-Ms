import { agendamentoSchema } from "@ms-barbearia/shared";
import { Router } from "express";
import { agendamentosController } from "../controllers/agendamentos.controller.js";
import { validarSchema } from "../middlewares/validarSchema.js";

export const agendamentosRoutes = Router();

agendamentosRoutes.get("/", agendamentosController.listar);
agendamentosRoutes.get("/:id", agendamentosController.buscar);
agendamentosRoutes.post("/", validarSchema(agendamentoSchema), agendamentosController.criar);
agendamentosRoutes.put("/:id", validarSchema(agendamentoSchema), agendamentosController.atualizar);
agendamentosRoutes.delete("/:id", agendamentosController.remover);

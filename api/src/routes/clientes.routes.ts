import { clienteSchema } from "@ms-barbearia/shared";
import { Router } from "express";
import { clientesController } from "../controllers/clientes.controller.js";
import { validarSchema } from "../middlewares/validarSchema.js";

export const clientesRoutes = Router();

clientesRoutes.get("/", clientesController.listar);
clientesRoutes.get("/:id", clientesController.buscar);
clientesRoutes.post("/", validarSchema(clienteSchema), clientesController.criar);
clientesRoutes.put("/:id", validarSchema(clienteSchema), clientesController.atualizar);
clientesRoutes.delete("/:id", clientesController.remover);

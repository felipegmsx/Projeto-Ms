import {Router} from "express";
import {agendamentosController} from "../controllers/agendamentos.controller.js";
import {autenticarCliente} from "../middlewares/autenticar.js";

export const minhaContaRoutes = Router();

minhaContaRoutes.get("/agendamentos", autenticarCliente, agendamentosController.listarDaConta);

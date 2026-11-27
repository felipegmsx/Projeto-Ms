import {reservaSchema} from "@ms-barbearia/shared";
import {Router} from "express";
import {reservaController} from "../controllers/reserva.controller.js";
import {autenticarReserva} from "../middlewares/autenticar.js";
import {validarSchema} from "../middlewares/validarSchema.js";

export const reservaRoutes = Router();

reservaRoutes.get("/catalogo", reservaController.catalogo);
reservaRoutes.get("/horarios", reservaController.horarios);
reservaRoutes.post("/", autenticarReserva, validarSchema(reservaSchema), reservaController.confirmar);

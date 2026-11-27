import {cadastroSchema, loginSchema} from "@ms-barbearia/shared";
import {Router} from "express";
import {cadastro, login} from "../controllers/auth.controller.js";
import {validarSchema} from "../middlewares/validarSchema.js";

export const authRoutes = Router();

authRoutes.post("/cadastro", validarSchema(cadastroSchema), cadastro);
authRoutes.post("/login", validarSchema(loginSchema), login);

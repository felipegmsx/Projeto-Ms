import { loginSchema } from "@ms-barbearia/shared";
import { Router } from "express";
import { login } from "../controllers/auth.controller.js";
import { validarSchema } from "../middlewares/validarSchema.js";

export const authRoutes = Router();

authRoutes.post("/login", validarSchema(loginSchema), login);

import { Router } from "express";
import { catalogoController } from "../controllers/catalogo.controller.js";
import { autenticar } from "../middlewares/autenticar.js";

export const catalogoRoutes = Router();

catalogoRoutes.get("/barbeiros", autenticar, catalogoController.listarBarbeiros);
catalogoRoutes.get("/servicos", autenticar, catalogoController.listarServicos);

import { barbeiroSchema, servicoSchema } from "@ms-barbearia/shared";
import { Router } from "express";
import { catalogoController } from "../controllers/catalogo.controller.js";
import { autenticarAdmin } from "../middlewares/autenticar.js";
import { validarSchema } from "../middlewares/validarSchema.js";

export const catalogoRoutes = Router();

catalogoRoutes.get("/barbeiros", autenticarAdmin, catalogoController.listarBarbeiros);
catalogoRoutes.get("/barbeiros/:id", autenticarAdmin, catalogoController.buscarBarbeiro);
catalogoRoutes.post("/barbeiros", autenticarAdmin, validarSchema(barbeiroSchema), catalogoController.criarBarbeiro);
catalogoRoutes.put("/barbeiros/:id", autenticarAdmin, validarSchema(barbeiroSchema), catalogoController.atualizarBarbeiro);
catalogoRoutes.delete("/barbeiros/:id", autenticarAdmin, catalogoController.removerBarbeiro);

catalogoRoutes.get("/servicos", autenticarAdmin, catalogoController.listarServicos);
catalogoRoutes.get("/servicos/:id", autenticarAdmin, catalogoController.buscarServico);
catalogoRoutes.post("/servicos", autenticarAdmin, validarSchema(servicoSchema), catalogoController.criarServico);
catalogoRoutes.put("/servicos/:id", autenticarAdmin, validarSchema(servicoSchema), catalogoController.atualizarServico);
catalogoRoutes.delete("/servicos/:id", autenticarAdmin, catalogoController.removerServico);
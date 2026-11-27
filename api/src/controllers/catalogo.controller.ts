import type { Request, Response } from "express";
import { catalogoService } from "../services/catalogo.service.js";

export const catalogoController = {
  async listarBarbeiros(_req: Request, res: Response) {
    res.json(await catalogoService.listarBarbeiros());
  },
  async listarServicos(_req: Request, res: Response) {
    res.json(await catalogoService.listarServicos());
  },
};

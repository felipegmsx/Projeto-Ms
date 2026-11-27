import type { ClienteInput } from "@ms-barbearia/shared";
import type { Request, Response } from "express";
import { clientesService } from "../services/clientes.service.js";
import { validarId } from "../utils/validarId.js";

export const clientesController = {
  async listar(_req: Request, res: Response) {
    res.json(await clientesService.listar());
  },
  async buscar(req: Request<{ id: string }>, res: Response) {
    res.json(await clientesService.buscar(validarId(req.params.id)));
  },
  async criar(req: Request<unknown, unknown, ClienteInput>, res: Response) {
    res.status(201).json(await clientesService.criar(req.body));
  },
  async atualizar(req: Request<{ id: string }, unknown, ClienteInput>, res: Response) {
    res.json(await clientesService.atualizar(validarId(req.params.id), req.body));
  },
  async remover(req: Request<{ id: string }>, res: Response) {
    await clientesService.remover(validarId(req.params.id));
    res.status(204).end();
  },
};

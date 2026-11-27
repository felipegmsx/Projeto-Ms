import type {BarbeiroInput, ServicoInput} from "@ms-barbearia/shared";
import type {Request, Response} from "express";
import {catalogoService} from "../services/catalogo.service.js";
import {validarId} from "../utils/validarId.js";

export const catalogoController = {
  async listarBarbeiros(_req: Request, res: Response) {
    res.json(await catalogoService.listarBarbeiros());
  },
  async buscarBarbeiro(req: Request<{id: string}>, res: Response) {
    res.json(await catalogoService.buscarBarbeiro(validarId(req.params.id)));
  },
  async criarBarbeiro(req: Request<unknown, unknown, BarbeiroInput>, res: Response) {
    res.status(201).json(await catalogoService.criarBarbeiro(req.body));
  },
  async atualizarBarbeiro(req: Request<{id: string}, unknown, BarbeiroInput>, res: Response) {
    res.json(await catalogoService.atualizarBarbeiro(validarId(req.params.id), req.body));
  },
  async removerBarbeiro(req: Request<{id: string}>, res: Response) {
    await catalogoService.removerBarbeiro(validarId(req.params.id));
    res.status(204).end();
  },
  async listarServicos(_req: Request, res: Response) {
    res.json(await catalogoService.listarServicos());
  },
  async buscarServico(req: Request<{id: string}>, res: Response) {
    res.json(await catalogoService.buscarServico(validarId(req.params.id)));
  },
  async criarServico(req: Request<unknown, unknown, ServicoInput>, res: Response) {
    res.status(201).json(await catalogoService.criarServico(req.body));
  },
  async atualizarServico(req: Request<{id: string}, unknown, ServicoInput>, res: Response) {
    res.json(await catalogoService.atualizarServico(validarId(req.params.id), req.body));
  },
  async removerServico(req: Request<{id: string}>, res: Response) {
    await catalogoService.removerServico(validarId(req.params.id));
    res.status(204).end();
  },
};

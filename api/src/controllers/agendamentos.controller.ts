import {dataSchema, type AgendamentoInput} from "@ms-barbearia/shared";
import type {Request, Response} from "express";
import {ErroHttp} from "../middlewares/erroHttp.js";
import {agendamentosService} from "../services/agendamentos.service.js";
import {validarId} from "../utils/validarId.js";

export const agendamentosController = {
  async listar(req: Request, res: Response) {
    const data = dataSchema.optional().safeParse(req.query.data);
    if (!data.success) throw new ErroHttp(400, "Informe uma data válida no formato AAAA-MM-DD.");
    res.json(await agendamentosService.listar(data.data));
  },
  async listarDaConta(req: Request, res: Response) {
    if (req.identidade?.perfil !== "CLIENTE") throw new ErroHttp(403, "Sua conta não tem permissão para acessar esta área.");
    const agendamentos = await agendamentosService.listarDaConta(req.identidade.id);
    res.set("Cache-Control", "no-store").json(agendamentos);
  },
  async buscar(req: Request<{id: string}>, res: Response) {
    res.json(await agendamentosService.buscar(validarId(req.params.id)));
  },
  async criar(req: Request<unknown, unknown, AgendamentoInput>, res: Response) {
    res.status(201).json(await agendamentosService.criar(req.body));
  },
  async atualizar(req: Request<{id: string}, unknown, AgendamentoInput>, res: Response) {
    res.json(await agendamentosService.atualizar(validarId(req.params.id), req.body));
  },
  async remover(req: Request<{id: string}>, res: Response) {
    await agendamentosService.remover(validarId(req.params.id));
    res.status(204).end();
  },
};

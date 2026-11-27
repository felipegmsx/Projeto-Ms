import {consultaHorariosSchema, type ReservaInput} from "@ms-barbearia/shared";
import type {Request, Response} from "express";
import {ErroHttp} from "../middlewares/erroHttp.js";
import {reservaService} from "../services/reserva.service.js";

export const reservaController = {
  async catalogo(_req: Request, res: Response) {
    res.json(await reservaService.catalogo());
  },
  async horarios(req: Request, res: Response) {
    const resultado = consultaHorariosSchema.safeParse(req.query);
    if (!resultado.success) {
      throw new ErroHttp(400, resultado.error.issues[0]?.message ?? "Confira os dados da consulta.");
    }
    res.set("Cache-Control", "no-store").json(await reservaService.horarios(resultado.data));
  },
  async confirmar(req: Request<unknown, unknown, ReservaInput>, res: Response) {
    const contaClienteId = req.identidade?.perfil === "CLIENTE" ? req.identidade.id : undefined;
    res.status(201).json(await reservaService.confirmar(req.body, contaClienteId));
  },
};
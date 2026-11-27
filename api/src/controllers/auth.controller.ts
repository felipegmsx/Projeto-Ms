import type {CadastroInput, LoginInput} from "@ms-barbearia/shared";
import type {Request, Response} from "express";
import {cadastrar, entrar} from "../services/auth.service.js";

export async function cadastro(req: Request<unknown, unknown, CadastroInput>, res: Response) {
  res.set("Cache-Control", "no-store").status(201).json(await cadastrar(req.body));
}

export async function login(req: Request<unknown, unknown, LoginInput>, res: Response) {
  res.set("Cache-Control", "no-store").json(await entrar(req.body));
}

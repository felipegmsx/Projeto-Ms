import type { LoginInput } from "@ms-barbearia/shared";
import type { Request, Response } from "express";
import { entrar } from "../services/auth.service.js";

export async function login(req: Request<unknown, unknown, LoginInput>, res: Response) {
  res.json(await entrar(req.body));
}

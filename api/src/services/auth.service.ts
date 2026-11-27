import type { LoginInput, Sessao } from "@ms-barbearia/shared";
import { compare } from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ErroHttp } from "../middlewares/erroHttp.js";
import { authRepository } from "../repositories/auth.repository.js";

export async function entrar({ email, senha }: LoginInput): Promise<Sessao> {
  const administrador = await authRepository.buscarPorEmail(email);
  if (!administrador || !await compare(senha, administrador.senha)) {
    throw new ErroHttp(401, "E-mail ou senha incorretos.");
  }

  const token = jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(administrador.id),
    issuer: "ms-barbearia",
    audience: "ms-barbearia-painel",
    expiresIn: "8h",
  });

  return { id: administrador.id, nome: administrador.nome, email: administrador.email, token };
}

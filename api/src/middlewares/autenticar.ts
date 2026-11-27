import {perfilSchema, type Perfil} from "@ms-barbearia/shared";
import type {RequestHandler} from "express";
import jwt from "jsonwebtoken";
import {env} from "../config/env.js";
import {ErroHttp} from "./erroHttp.js";

interface Identidade {
  id: number;
  perfil: Perfil;
}

declare module "express-serve-static-core" {
  interface Request {
    identidade?: Identidade;
  }
}

function lerIdentidade(autorizacao: string): Identidade | undefined {
  const token = autorizacao.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return;
  try {
    const dados = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "ms-barbearia",
      audience: "ms-barbearia-painel",
    });
    if (typeof dados === "string" || typeof dados.sub !== "string" || !/^[1-9]\d*$/.test(dados.sub)) return;
    const perfil = perfilSchema.safeParse(dados.perfil);
    const id = Number(dados.sub);
    if (perfil.success && id <= 2_147_483_647) return {id, perfil: perfil.data};
  } catch {
    return;
  }
}

function exigirPerfil(perfil: Perfil): RequestHandler {
  return (req, _res, next) => {
    const autorizacao = req.get("Authorization");
    if (!autorizacao) throw new ErroHttp(401, "Entre para acessar esta área.");

    const identidade = lerIdentidade(autorizacao);
    if (!identidade) throw new ErroHttp(401, "Sua sessão expirou. Entre novamente.");
    if (identidade.perfil !== perfil) throw new ErroHttp(403, "Sua conta não tem permissão para acessar esta área.");

    req.identidade = identidade;
    next();
  };
}

export const autenticarAdmin = exigirPerfil("ADMIN");
export const autenticarCliente = exigirPerfil("CLIENTE");

export const autenticarReserva: RequestHandler = (req, _res, next) => {
  const autorizacao = req.get("Authorization");
  if (autorizacao !== undefined) {
    const identidade = lerIdentidade(autorizacao);
    if (!identidade) throw new ErroHttp(401, "Sua sessão expirou. Entre novamente.");
    req.identidade = identidade;
  }
  next();
};

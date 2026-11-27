import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const autenticar: RequestHandler = (req, res, next) => {
  const token = req.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) {
    res.status(401).json({ mensagem: "Entre para acessar o painel." });
    return;
  }

  try {
    jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "ms-barbearia",
      audience: "ms-barbearia-painel",
    });
    next();
  } catch {
    res.status(401).json({ mensagem: "Sua sessão expirou. Entre novamente." });
  }
};

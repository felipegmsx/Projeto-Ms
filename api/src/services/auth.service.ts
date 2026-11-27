import {EMAIL_ADMINISTRADOR, type CadastroInput, type LoginInput, type Perfil, type Sessao} from "@ms-barbearia/shared";
import {compare, hash} from "bcryptjs";
import jwt from "jsonwebtoken";
import {env} from "../config/env.js";
import {ErroHttp} from "../middlewares/erroHttp.js";
import {authRepository} from "../repositories/auth.repository.js";

function criarSessao({id, nome, email}: Pick<Sessao, "id" | "nome" | "email">, perfil: Perfil): Sessao {
  const token = jwt.sign({perfil}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(id),
    issuer: "ms-barbearia",
    audience: "ms-barbearia-painel",
    expiresIn: "8h",
  });

  return {id, nome, email, perfil, token};
}

export async function cadastrar({nome, email, senha}: CadastroInput): Promise<Sessao> {
  if (email === EMAIL_ADMINISTRADOR) throw new ErroHttp(409, "Este e-mail está reservado para a administração.");

  const senhaHash = await hash(senha, 12);
  const cliente = await authRepository.criarCliente({nome, email, senha: senhaHash});
  return criarSessao(cliente, "CLIENTE");
}

export async function entrar({email, senha}: LoginInput): Promise<Sessao> {
  const perfil: Perfil = email === EMAIL_ADMINISTRADOR ? "ADMIN" : "CLIENTE";
  const usuario = await (perfil === "ADMIN"
    ? authRepository.buscarAdministradorPorEmail(email)
    : authRepository.buscarClientePorEmail(email));
  if (!usuario || !await compare(senha, usuario.senha)) {
    throw new ErroHttp(401, "E-mail ou senha incorretos.");
  }

  return criarSessao(usuario, perfil);
}

import type { ClienteInput } from "@ms-barbearia/shared";
import { ErroHttp } from "../middlewares/erroHttp.js";
import { clientesRepository } from "../repositories/clientes.repository.js";

export function prepararCadastro({ nome, telefone, email }: ClienteInput) {
  const digitos = telefone.replace(/\D/g, "");
  const ddd = digitos.slice(0, 2);
  const prefixo = digitos.slice(2, -4);
  return { nome, telefone: "(" + ddd + ") " + prefixo + "-" + digitos.slice(-4), email: email || null };
}

export const clientesService = {
  listar: clientesRepository.listar,
  async buscar(id: number) {
    const cliente = await clientesRepository.buscar(id);
    if (!cliente) throw new ErroHttp(404, "Cliente não encontrado.");
    return cliente;
  },
  criar(input: ClienteInput) {
    return clientesRepository.criar(prepararCadastro(input));
  },
  atualizar(id: number, input: ClienteInput) {
    return clientesRepository.atualizar(id, prepararCadastro(input));
  },
  remover: clientesRepository.remover,
};

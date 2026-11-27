import type {Barbeiro, Servico as ServicoDTO, ServicoInput} from "@ms-barbearia/shared";
import type {Servico} from "@prisma/client";
import {ErroHttp} from "../middlewares/erroHttp.js";
import {catalogoRepository} from "../repositories/catalogo.repository.js";

export function formatarBarbeiro({id, nome, especialidade}: Barbeiro): Barbeiro {
  return {id, nome, especialidade};
}

export function formatarServico({precoCentavos, ...servico}: Servico): ServicoDTO {
  return {...servico, preco: precoCentavos / 100};
}

function prepararServico({preco, ...servico}: ServicoInput) {
  return {...servico, precoCentavos: Math.round(preco * 100)};
}

export const catalogoService = {
  listarBarbeiros: catalogoRepository.listarBarbeiros,
  async buscarBarbeiro(id: number) {
    const barbeiro = await catalogoRepository.buscarBarbeiro(id);
    if (!barbeiro) throw new ErroHttp(404, "Barbeiro não encontrado.");
    return barbeiro;
  },
  criarBarbeiro: catalogoRepository.criarBarbeiro,
  atualizarBarbeiro: catalogoRepository.atualizarBarbeiro,
  removerBarbeiro: catalogoRepository.removerBarbeiro,
  async listarServicos() {
    const servicos = await catalogoRepository.listarServicos();
    return servicos.map(formatarServico);
  },
  async buscarServico(id: number) {
    const servico = await catalogoRepository.buscarServico(id);
    if (!servico) throw new ErroHttp(404, "Serviço não encontrado.");
    return formatarServico(servico);
  },
  async criarServico(input: ServicoInput) {
    return formatarServico(await catalogoRepository.criarServico(prepararServico(input)));
  },
  async atualizarServico(id: number, input: ServicoInput) {
    return formatarServico(await catalogoRepository.atualizarServico(id, prepararServico(input)));
  },
  removerServico: catalogoRepository.removerServico,
};

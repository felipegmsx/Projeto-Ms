import type { Barbeiro, Servico as ServicoDTO } from "@ms-barbearia/shared";
import type { Servico } from "@prisma/client";
import { catalogoRepository } from "../repositories/catalogo.repository.js";

export function formatarBarbeiro({ id, nome, especialidade }: Barbeiro): Barbeiro {
  return { id, nome, especialidade };
}

export function formatarServico({ precoCentavos, ...servico }: Servico): ServicoDTO {
  return { ...servico, preco: precoCentavos / 100 };
}

export const catalogoService = {
  async listarBarbeiros() {
    const barbeiros = await catalogoRepository.listarBarbeiros();
    return barbeiros.map(formatarBarbeiro);
  },
  async listarServicos() {
    const servicos = await catalogoRepository.listarServicos();
    return servicos.map(formatarServico);
  },
};

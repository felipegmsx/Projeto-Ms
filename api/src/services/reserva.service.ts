import type {ConsultaHorarios, ReservaCatalogo, ReservaConfirmada, ReservaHorarios, ReservaInput} from "@ms-barbearia/shared";
import type {Prisma} from "@prisma/client";
import {prisma} from "../config/prisma.js";
import {ErroHttp} from "../middlewares/erroHttp.js";
import {agendamentosRepository} from "../repositories/agendamentos.repository.js";
import {catalogoRepository} from "../repositories/catalogo.repository.js";
import {clientesRepository} from "../repositories/clientes.repository.js";
import {formatarHorario, minutosDesdeMeiaNoite} from "../utils/horario.js";
import {alterarAgenda, validarConflitoAgenda} from "./agendamentos.service.js";
import {formatarBarbeiro, formatarServico} from "./catalogo.service.js";
import {prepararCadastro} from "./clientes.service.js";

const abertura = 9 * 60;
const fechamento = 19 * 60;
const passo = 30;
const fusoHorario = "America/Fortaleza";
const dataLocal = new Intl.DateTimeFormat("en-CA", {timeZone: fusoHorario});
const horaLocal = new Intl.DateTimeFormat("pt-BR", {
  timeZone: fusoHorario,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function primeiroMinutoDisponivel(data: string) {
  const agora = new Date();
  const hoje = dataLocal.format(agora);
  if (data < hoje) return fechamento;
  if (data > hoje) return abertura;
  return Math.max(abertura, minutosDesdeMeiaNoite(horaLocal.format(agora)) + 1);
}

async function buscarSelecao(
  {barbeiroId, servicoIds}: ConsultaHorarios,
  banco: Prisma.TransactionClient = prisma,
) {
  const [barbeiro, servicos] = await Promise.all([
    catalogoRepository.buscarBarbeiro(barbeiroId, banco),
    catalogoRepository.buscarServicos(servicoIds, banco),
  ]);
  if (!barbeiro?.aceitaReservasOnline) throw new ErroHttp(404, "Barbeiro não encontrado.");
  const porId = new Map(servicos.map((servico) => [servico.id, servico]));
  const emOrdem = servicoIds.map((id) => {
    const servico = porId.get(id);
    if (!servico) throw new ErroHttp(404, "Serviço não encontrado.");
    return servico;
  });
  const duracao = emOrdem.reduce((total, servico) => total + servico.duracao, 0);
  return {barbeiro, servicos: emOrdem, duracao};
}

export const reservaService = {
  async catalogo(): Promise<ReservaCatalogo> {
    const [barbeiros, servicos] = await Promise.all([
      catalogoRepository.listarBarbeirosOnline(),
      catalogoRepository.listarServicos(),
    ]);
    return {barbeiros: barbeiros.map(formatarBarbeiro), servicos: servicos.map(formatarServico)};
  },
  async horarios(consulta: ConsultaHorarios): Promise<ReservaHorarios> {
    const {duracao} = await buscarSelecao(consulta);
    const ocupados = await agendamentosRepository.listarOcupados(consulta);
    const intervalos = ocupados.map(({hora, fimMinutos}) => ({
      inicio: minutosDesdeMeiaNoite(hora),
      fim: fimMinutos,
    }));
    const minimo = primeiroMinutoDisponivel(consulta.data);
    const horarios: string[] = [];
    for (let inicio = Math.ceil(minimo / passo) * passo; inicio + duracao <= fechamento; inicio += passo) {
      const reservado = intervalos.some((item) => inicio < item.fim && item.inicio < inicio + duracao);
      if (!reservado) horarios.push(formatarHorario(inicio));
    }
    return {horarios};
  },
  async confirmar(input: ReservaInput, contaClienteId?: number): Promise<ReservaConfirmada> {
    return alterarAgenda(async (banco) => {
      const {barbeiro, servicos, duracao} = await buscarSelecao(input, banco);
      const inicio = minutosDesdeMeiaNoite(input.hora);
      const fim = inicio + duracao;
      if (inicio < primeiroMinutoDisponivel(input.data) || inicio % passo !== 0 || fim > fechamento) {
        throw new ErroHttp(400, "Escolha um horário disponível na agenda.");
      }
      await validarConflitoAgenda(input, {inicio, fim}, banco);

      const cliente = await clientesRepository.obterOuCriar(prepararCadastro(input), banco);
      const agendamento = await agendamentosRepository.criar({
        clienteId: cliente.id,
        contaClienteId,
        barbeiroId: barbeiro.id,
        servicoId: servicos[0].id,
        data: input.data,
        hora: input.hora,
        fimMinutos: fim,
        itens: {
          create: servicos.map(({id, precoCentavos, duracao}, ordem) => ({
            servicoId: id, precoCentavos, duracao, ordem,
          })),
        },
      }, banco);

      return {
        id: agendamento.id,
        data: agendamento.data,
        hora: agendamento.hora,
        barbeiro: formatarBarbeiro(barbeiro),
        servicos: servicos.map(formatarServico),
        subtotal: servicos.reduce((total, servico) => total + servico.precoCentavos, 0) / 100,
        pagamento: "SIMULADO",
      };
    });
  },
};

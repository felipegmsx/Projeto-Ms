/// <reference types="node" />
import "dotenv/config";
import {EMAIL_ADMINISTRADOR} from "@ms-barbearia/shared";
import {PrismaClient, type StatusAgendamento} from "@prisma/client";
import {hash} from "bcryptjs";
import {formatarHorario, minutosDesdeMeiaNoite} from "../src/utils/horario.js";

const prisma = new PrismaClient();

async function seed() {
  const senhaAdministrador = await hash("msprojeto", 12);
  await prisma.administrador.upsert({
    where: {email: EMAIL_ADMINISTRADOR},
    create: {nome: "Administração MS", email: EMAIL_ADMINISTRADOR, senha: senhaAdministrador},
    update: {senha: senhaAdministrador},
  });

  const nomesOnline = ["Ryan", "Rodrigo", "Targino", "Michael (Mike)", "Lucas Cordula"];
  for (const nome of nomesOnline) {
    await prisma.barbeiro.upsert({
      where: {nome},
      create: {nome, especialidade: "Corte e barba", aceitaReservasOnline: true},
      update: {aceitaReservasOnline: true},
    });
  }

  const barbeiros = [
    {nome: "Mateus Silva", especialidade: "Cortes clássicos e degradê"},
  ];
  const equipe = await Promise.all(barbeiros.map((barbeiro) => prisma.barbeiro.upsert({
    where: {nome: barbeiro.nome},
    create: barbeiro,
    update: {},
  })));
  const servicos = [
    {
      nome: "Corte clássico",
      descricao: "Corte personalizado na tesoura ou máquina, com acabamento.",
      precoCentavos: 4500,
      duracao: 30,
    },
    {
      nome: "Barba",
      descricao: "Modelagem, alinhamento e finalização da barba.",
      precoCentavos: 3000,
      duracao: 30,
    },
    {
      nome: "Corte + barba",
      descricao: "Sessão completa com corte, modelagem da barba e finalização.",
      precoCentavos: 6500,
      duracao: 60,
    },
  ];
  const catalogo = await Promise.all(servicos.map((servico) => prisma.servico.upsert({
    where: {nome: servico.nome},
    create: servico,
    update: {},
  })));
  const clientes = [
    {nome: "Bruno Carvalho", telefone: "(83) 90000-0101", email: "bruno@example.com"},
  ];
  const cadastro = await Promise.all(clientes.map((cliente) => prisma.cliente.upsert({
    where: {nome_telefone: {nome: cliente.nome, telefone: cliente.telefone}},
    create: cliente,
    update: {},
  })));

  const emailContaDemo = "cliente@msbarbearia.example";
  const contaDemo = await prisma.contaCliente.upsert({
    where: {email: emailContaDemo},
    create: {nome: clientes[0].nome, email: emailContaDemo, senha: await hash("MsCliente123", 12)},
    update: {},
  });

  const agora = new Date();
  const dataLocal = new Intl.DateTimeFormat("en-CA", {timeZone: "America/Fortaleza"});
  const hoje = dataLocal.format(agora);
  const amanha = dataLocal.format(new Date(agora.getTime() + 86_400_000));
  const agenda: Array<{
    cliente: number;
    barbeiro: number;
    servico: number;
    data: string;
    hora: string;
    status: StatusAgendamento;
  }> = [
    {cliente: 0, barbeiro: 0, servico: 0, data: hoje, hora: "09:00", status: "CONCLUIDO"},
    {cliente: 0, barbeiro: 0, servico: 2, data: amanha, hora: "10:00", status: "AGENDADO"},
    {cliente: 0, barbeiro: 0, servico: 0, data: amanha, hora: "17:00", status: "AGENDADO"},
  ];

  for (const item of agenda) {
    const barbeiroId = equipe[item.barbeiro].id;
    const servico = catalogo[item.servico];
    const inicio = minutosDesdeMeiaNoite(item.hora);
    const fimMinutos = inicio + servico.duracao;
    const existente = await prisma.agendamento.findFirst({
      where: {
        barbeiroId,
        data: item.data,
        OR: [
          {hora: item.hora},
          {
            status: {not: "CANCELADO"},
            hora: {lt: formatarHorario(fimMinutos)},
            fimMinutos: {gt: inicio},
          },
        ],
      },
    });
    if (existente) continue;

    await prisma.agendamento.create({
      data: {
        barbeiroId,
        servicoId: servico.id,
        clienteId: cadastro[item.cliente].id,
        contaClienteId: item.cliente === 0 ? contaDemo.id : null,
        data: item.data,
        hora: item.hora,
        fimMinutos,
        status: item.status,
        itens: {
          create: {
            servicoId: servico.id,
            ordem: 0,
            precoCentavos: servico.precoCentavos,
            duracao: servico.duracao,
          },
        },
      },
    });
  }

  console.log("Dados de demonstração disponíveis.");
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

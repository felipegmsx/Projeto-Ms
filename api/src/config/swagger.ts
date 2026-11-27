import { agendamentoSchema, clienteSchema, dataSchema, horaSchema, loginSchema, reservaSchema, statusAgendamentoSchema } from "@ms-barbearia/shared";
import { z } from "zod";

const clienteResposta = z.object({
  id: z.int().positive(),
  nome: z.string(),
  telefone: z.string(),
  email: z.email().nullable(),
});
const barbeiroResposta = z.object({
  id: z.int().positive(),
  nome: z.string(),
  especialidade: z.string(),
});
const servicoResposta = z.object({
  id: z.int().positive(),
  nome: z.string(),
  descricao: z.string(),
  preco: z.number(),
  duracao: z.int().positive(),
});
const agendamentoResposta = agendamentoSchema.extend({
  id: z.int().positive(),
  status: statusAgendamentoSchema,
  cliente: clienteResposta,
  barbeiro: barbeiroResposta,
  servico: servicoResposta,
});
const sessaoResposta = z.object({
  id: z.int().positive(),
  nome: z.string(),
  email: z.email(),
  token: z.string(),
});

function corpo(schema: z.ZodType, example: object) {
  return {
    required: true,
    content: { "application/json": { schema: z.toJSONSchema(schema, { io: "input" }), example } },
  };
}

function resposta(description: string, schema?: z.ZodType) {
  return {
    description,
    ...(schema ? { content: { "application/json": { schema: z.toJSONSchema(schema) } } } : {}),
  };
}

function erro(description: string) {
  return resposta(description, z.object({ mensagem: z.string() }));
}

const errosComuns = {
  "400": erro("Confira os dados informados."),
  "401": erro("É necessário um token de acesso válido."),
};
const naoEncontrado = erro("Registro não encontrado.");
const conflito = erro("O horário está ocupado, o cadastro já existe ou o registro está em uso.");

const parametrosId = [
  { name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } },
];
const parametrosData = [
  { name: "data", in: "query", schema: { type: "string", format: "date" }, description: "Data no horário de Fortaleza." },
];
const clienteExemplo = { nome: "André Lima", telefone: "(85) 90000-0110", email: "andre@example.com" };
const agendamentoExemplo = {
  clienteId: 1,
  barbeiroId: 1,
  servicoId: 1,
  data: "2026-12-01",
  hora: "13:00",
  status: "AGENDADO",
};

export const swaggerSpec = {
  openapi: "3.1.0",
  info: {
    title: "Ms Barbearia",
    version: "1.0.0",
    description: "API de reservas online, catálogo e gestão da agenda.",
  },
  servers: [{ url: "/" }],
  security: [{ bearerAuth: [] }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  paths: {
    "/reserva/catalogo": {
      get: {
        tags: ["Reserva online"],
        summary: "Lista barbeiros disponíveis e serviços",
        security: [],
        responses: {
          "200": resposta("Catálogo encontrado.", z.object({
            barbeiros: z.array(barbeiroResposta),
            servicos: z.array(servicoResposta),
          })),
        },
      },
    },
    "/reserva/horarios": {
      get: {
        tags: ["Reserva online"],
        summary: "Consulta horários livres para a duração total dos serviços",
        description: "Horários de demonstração em Fortaleza. As reservas começam a cada 30 minutos a partir das 09:00 e terminam até as 19:00.",
        security: [],
        parameters: [
          { ...parametrosData[0], required: true },
          { name: "barbeiroId", in: "query", required: true, schema: { type: "integer", minimum: 1 }, description: "ID obtido no catálogo." },
          { name: "servicoIds", in: "query", required: true, schema: { type: "string", example: "1,2" }, description: "IDs de um ou mais serviços, separados por vírgula e sem repetição." },
        ],
        responses: {
          "200": resposta("Horários disponíveis.", z.object({ horarios: z.array(horaSchema) })),
          "400": errosComuns["400"],
          "404": naoEncontrado,
        },
      },
    },
    "/reserva": {
      post: {
        tags: ["Reserva online"],
        summary: "Confirma a reserva com pagamento simulado",
        description: "Os preços e a duração vêm do catálogo. Nenhum dado de pagamento é necessário.",
        security: [],
        requestBody: corpo(reservaSchema, {
          ...clienteExemplo,
          barbeiroId: 1,
          servicoIds: [1, 2],
          data: agendamentoExemplo.data,
          hora: agendamentoExemplo.hora,
        }),
        responses: {
          "201": resposta("Reserva confirmada.", z.object({
            id: z.int().positive(),
            data: dataSchema,
            hora: horaSchema,
            barbeiro: barbeiroResposta,
            servicos: z.array(servicoResposta),
            subtotal: z.number(),
            pagamento: z.literal("SIMULADO"),
          })),
          "400": errosComuns["400"],
          "404": naoEncontrado,
          "409": conflito,
        },
      },
    },
    "/health": {
      get: {
        tags: ["Status"],
        summary: "Verifica a API e a conexão com o banco",
        security: [],
        responses: { "200": resposta("API disponível.", z.object({ status: z.literal("ok") })) },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Autenticação"],
        summary: "Inicia uma sessão do painel",
        security: [],
        requestBody: corpo(loginSchema, { email: "admin@msbarbearia.com", senha: "Barbearia123" }),
        responses: {
          "200": resposta("Sessão iniciada. Use o token em Authorize.", sessaoResposta),
          "400": errosComuns["400"],
          "401": erro("E-mail ou senha incorretos."),
        },
      },
    },
    "/clientes": {
      get: {
        tags: ["Clientes"],
        summary: "Lista os clientes",
        responses: { "200": resposta("Clientes encontrados.", z.array(clienteResposta)), "401": errosComuns["401"] },
      },
      post: {
        tags: ["Clientes"],
        summary: "Cadastra um cliente",
        requestBody: corpo(clienteSchema, clienteExemplo),
        responses: { "201": resposta("Cliente cadastrado.", clienteResposta), ...errosComuns, "409": conflito },
      },
    },
    "/clientes/{id}": {
      parameters: parametrosId,
      get: {
        tags: ["Clientes"],
        summary: "Busca um cliente",
        responses: { "200": resposta("Cliente encontrado.", clienteResposta), ...errosComuns, "404": naoEncontrado },
      },
      put: {
        tags: ["Clientes"],
        summary: "Atualiza um cliente",
        requestBody: corpo(clienteSchema, clienteExemplo),
        responses: {
          "200": resposta("Cliente atualizado.", clienteResposta),
          ...errosComuns,
          "404": naoEncontrado,
          "409": conflito,
        },
      },
      delete: {
        tags: ["Clientes"],
        summary: "Remove um cliente sem agendamentos vinculados",
        responses: { "204": resposta("Cliente removido."), ...errosComuns, "404": naoEncontrado, "409": conflito },
      },
    },
    "/barbeiros": {
      get: {
        tags: ["Catálogo"],
        summary: "Lista os profissionais",
        responses: { "200": resposta("Profissionais encontrados.", z.array(barbeiroResposta)), "401": errosComuns["401"] },
      },
    },
    "/servicos": {
      get: {
        tags: ["Catálogo"],
        summary: "Lista os serviços, preços em reais e duração em minutos",
        responses: { "200": resposta("Serviços encontrados.", z.array(servicoResposta)), "401": errosComuns["401"] },
      },
    },
    "/agendamentos": {
      get: {
        tags: ["Agenda"],
        summary: "Lista os agendamentos com filtro opcional por data",
        parameters: parametrosData,
        responses: { "200": resposta("Agendamentos encontrados.", z.array(agendamentoResposta)), ...errosComuns },
      },
      post: {
        tags: ["Agenda"],
        summary: "Cria um agendamento e verifica a disponibilidade do barbeiro",
        requestBody: corpo(agendamentoSchema, agendamentoExemplo),
        responses: {
          "201": resposta("Agendamento criado.", agendamentoResposta),
          ...errosComuns,
          "404": naoEncontrado,
          "409": conflito,
        },
      },
    },
    "/agendamentos/{id}": {
      parameters: parametrosId,
      get: {
        tags: ["Agenda"],
        summary: "Busca um agendamento",
        responses: {
          "200": resposta("Agendamento encontrado.", agendamentoResposta),
          ...errosComuns,
          "404": naoEncontrado,
        },
      },
      put: {
        tags: ["Agenda"],
        summary: "Reagenda ou altera a situação de um atendimento",
        requestBody: corpo(agendamentoSchema, agendamentoExemplo),
        responses: {
          "200": resposta("Agendamento atualizado.", agendamentoResposta),
          ...errosComuns,
          "404": naoEncontrado,
          "409": conflito,
        },
      },
      delete: {
        tags: ["Agenda"],
        summary: "Remove um agendamento",
        responses: { "204": resposta("Agendamento removido."), ...errosComuns, "404": naoEncontrado },
      },
    },
  },
};


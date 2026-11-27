import {
  agendamentoSchema,
  barbeiroSchema,
  cadastroSchema,
  clienteSchema,
  dataSchema,
  EMAIL_ADMINISTRADOR,
  horaSchema,
  loginSchema,
  perfilSchema,
  reservaSchema,
  servicoSchema,
  statusAgendamentoSchema,
} from "@ms-barbearia/shared";
import {z} from "zod";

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
const barbeiroAdministrativoResposta = barbeiroResposta.extend({aceitaReservasOnline: z.boolean()});
const servicoResposta = z.object({
  id: z.int().positive(),
  nome: z.string(),
  descricao: z.string(),
  preco: z.number(),
  duracao: z.int().positive(),
});
const agendamentoDaContaResposta = z.object({
  id: z.int().positive(),
  data: dataSchema,
  hora: horaSchema,
  status: statusAgendamentoSchema,
  barbeiro: barbeiroResposta,
  servicos: z.array(servicoResposta).min(1),
});
const agendamentoResposta = agendamentoSchema.extend({
  ...agendamentoDaContaResposta.shape,
  cliente: clienteResposta,
  servico: servicoResposta,
});
const sessaoResposta = z.object({
  id: z.int().positive(),
  nome: z.string(),
  email: z.email(),
  perfil: perfilSchema,
  token: z.string(),
});

function corpo(schema: z.ZodType, example: object) {
  return {
    required: true,
    content: {"application/json": {schema: z.toJSONSchema(schema, {io: "input"}), example}},
  };
}

function resposta(description: string, schema?: z.ZodType) {
  return {
    description,
    ...(schema ? {content: {"application/json": {schema: z.toJSONSchema(schema)}}} : {}),
  };
}

function erro(description: string) {
  return resposta(description, z.object({mensagem: z.string()}));
}

const errosPermissao = {
  "401": erro("É necessário um token de acesso válido."),
  "403": erro("O perfil da conta não tem permissão para esta operação."),
};
const errosComuns = {
  "400": resposta("Confira os dados informados.", z.object({
    mensagem: z.string(),
    erros: z.record(z.string(), z.array(z.string())).optional(),
  })),
  ...errosPermissao,
};
const naoEncontrado = erro("Registro não encontrado.");
const conflito = erro("O horário está ocupado, o cadastro já existe ou o registro está em uso.");

const parametrosId = [
  {name: "id", in: "path", required: true, schema: {type: "integer", minimum: 1}},
];
const parametrosData = [
  {name: "data", in: "query", schema: {type: "string", format: "date"}, description: "Data no horário de Fortaleza."},
];
const clienteExemplo = {nome: "André Lima", telefone: "(85) 90000-0110", email: "andre@example.com"};
const barbeiroExemplo = {nome: "Rafael Lima", especialidade: "Corte na tesoura", aceitaReservasOnline: true};
const servicoExemplo = {nome: "Corte infantil", descricao: "Corte e acabamento.", preco: 45, duracao: 35};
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
  servers: [{url: "/"}],
  security: [{bearerAuth: []}],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Use o token do login. As rotas de gestão exigem perfil ADMIN e Minha conta exige perfil CLIENTE.",
      },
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
          {...parametrosData[0], required: true},
          {name: "barbeiroId", in: "query", required: true, schema: {type: "integer", minimum: 1}, description: "ID obtido no catálogo."},
          {name: "servicoIds", in: "query", required: true, schema: {type: "string", example: "1,2"}, description: "IDs de um ou mais serviços, separados por vírgula e sem repetição."},
        ],
        responses: {
          "200": resposta("Horários disponíveis.", z.object({horarios: z.array(horaSchema)})),
          "400": errosComuns["400"],
          "404": naoEncontrado,
        },
      },
    },
    "/reserva": {
      post: {
        tags: ["Reserva online"],
        summary: "Confirma a reserva com pagamento simulado",
        description: "Os preços e a duração vêm do catálogo. Reservas com token de cliente ficam no seu histórico.",
        security: [{}, {bearerAuth: []}],
        requestBody: corpo(reservaSchema, {
          nome: clienteExemplo.nome,
          telefone: clienteExemplo.telefone,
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
          "401": errosPermissao["401"],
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
        responses: {"200": resposta("API disponível.", z.object({status: z.literal("ok")}))},
      },
    },
    "/auth/login": {
      post: {
        tags: ["Autenticação"],
        summary: "Inicia a sessão de cliente ou administrador",
        security: [],
        requestBody: corpo(loginSchema, {email: EMAIL_ADMINISTRADOR, senha: "msprojeto"}),
        responses: {
          "200": resposta("Sessão iniciada. Use o token em Authorize.", sessaoResposta),
          "400": errosComuns["400"],
          "401": erro("E-mail ou senha incorretos."),
        },
      },
    },
    "/auth/cadastro": {
      post: {
        tags: ["Autenticação"],
        summary: "Cria uma conta de cliente",
        description: "A senha deve ter pelo menos 8 caracteres e até 72 bytes. O e-mail da administração é reservado.",
        security: [],
        requestBody: corpo(cadastroSchema, {nome: "André Lima", email: "andre@example.com", senha: "Exemplo123"}),
        responses: {
          "201": resposta("Conta criada. Use o token em Authorize.", sessaoResposta),
          "400": errosComuns["400"],
          "409": erro("O e-mail está em uso ou é reservado para a administração."),
        },
      },
    },
    "/minha-conta/agendamentos": {
      get: {
        tags: ["Minha conta"],
        summary: "Lista as reservas vinculadas à conta do cliente autenticado",
        responses: {
          "200": resposta("Histórico do cliente encontrado.", z.array(agendamentoDaContaResposta)),
          ...errosPermissao,
        },
      },
    },
    "/clientes": {
      get: {
        tags: ["Clientes"],
        summary: "Lista os clientes",
        responses: {"200": resposta("Clientes encontrados.", z.array(clienteResposta)), ...errosPermissao},
      },
      post: {
        tags: ["Clientes"],
        summary: "Cadastra um cliente",
        requestBody: corpo(clienteSchema, clienteExemplo),
        responses: {"201": resposta("Cliente cadastrado.", clienteResposta), ...errosComuns, "409": conflito},
      },
    },
    "/clientes/{id}": {
      parameters: parametrosId,
      get: {
        tags: ["Clientes"],
        summary: "Busca um cliente",
        responses: {"200": resposta("Cliente encontrado.", clienteResposta), ...errosComuns, "404": naoEncontrado},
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
        responses: {"204": resposta("Cliente removido."), ...errosComuns, "404": naoEncontrado, "409": conflito},
      },
    },
    "/barbeiros": {
      get: {
        tags: ["Catálogo"],
        summary: "Lista os profissionais",
        responses: {
          "200": resposta("Profissionais encontrados.", z.array(barbeiroAdministrativoResposta)),
          ...errosPermissao,
        },
      },
      post: {
        tags: ["Catálogo"],
        summary: "Cadastra um profissional",
        requestBody: corpo(barbeiroSchema, barbeiroExemplo),
        responses: {
          "201": resposta("Profissional cadastrado.", barbeiroAdministrativoResposta),
          ...errosComuns,
          "409": conflito,
        },
      },
    },
    "/barbeiros/{id}": {
      parameters: parametrosId,
      get: {
        tags: ["Catálogo"],
        summary: "Busca um profissional",
        responses: {
          "200": resposta("Profissional encontrado.", barbeiroAdministrativoResposta),
          ...errosComuns,
          "404": naoEncontrado,
        },
      },
      put: {
        tags: ["Catálogo"],
        summary: "Atualiza um profissional",
        requestBody: corpo(barbeiroSchema, barbeiroExemplo),
        responses: {
          "200": resposta("Profissional atualizado.", barbeiroAdministrativoResposta),
          ...errosComuns,
          "404": naoEncontrado,
          "409": conflito,
        },
      },
      delete: {
        tags: ["Catálogo"],
        summary: "Remove um profissional sem agendamentos vinculados",
        responses: {"204": resposta("Profissional removido."), ...errosComuns, "404": naoEncontrado, "409": conflito},
      },
    },
    "/servicos": {
      get: {
        tags: ["Catálogo"],
        summary: "Lista os serviços, preços em reais e duração em minutos",
        responses: {"200": resposta("Serviços encontrados.", z.array(servicoResposta)), ...errosPermissao},
      },
      post: {
        tags: ["Catálogo"],
        summary: "Cadastra um serviço",
        requestBody: corpo(servicoSchema, servicoExemplo),
        responses: {"201": resposta("Serviço cadastrado.", servicoResposta), ...errosComuns, "409": conflito},
      },
    },
    "/servicos/{id}": {
      parameters: parametrosId,
      get: {
        tags: ["Catálogo"],
        summary: "Busca um serviço",
        responses: {"200": resposta("Serviço encontrado.", servicoResposta), ...errosComuns, "404": naoEncontrado},
      },
      put: {
        tags: ["Catálogo"],
        summary: "Atualiza um serviço",
        requestBody: corpo(servicoSchema, servicoExemplo),
        responses: {
          "200": resposta("Serviço atualizado.", servicoResposta),
          ...errosComuns,
          "404": naoEncontrado,
          "409": conflito,
        },
      },
      delete: {
        tags: ["Catálogo"],
        summary: "Remove um serviço sem agendamentos vinculados",
        responses: {"204": resposta("Serviço removido."), ...errosComuns, "404": naoEncontrado, "409": conflito},
      },
    },
    "/agendamentos": {
      get: {
        tags: ["Agenda"],
        summary: "Lista os agendamentos com filtro opcional por data",
        parameters: parametrosData,
        responses: {"200": resposta("Agendamentos encontrados.", z.array(agendamentoResposta)), ...errosComuns},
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
        responses: {"204": resposta("Agendamento removido."), ...errosComuns, "404": naoEncontrado},
      },
    },
  },
};

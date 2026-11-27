import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import {env} from "./config/env.js";
import {prisma} from "./config/prisma.js";
import {swaggerSpec} from "./config/swagger.js";
import {autenticarAdmin} from "./middlewares/autenticar.js";
import {tratarErro} from "./middlewares/erroHttp.js";
import {agendamentosRoutes} from "./routes/agendamentos.routes.js";
import {authRoutes} from "./routes/auth.routes.js";
import {catalogoRoutes} from "./routes/catalogo.routes.js";
import {clientesRoutes} from "./routes/clientes.routes.js";
import {minhaContaRoutes} from "./routes/minhaConta.routes.js";
import {reservaRoutes} from "./routes/reserva.routes.js";

const app = express();
app.disable("x-powered-by");
app.use(cors({origin: env.FRONTEND_URL}));
app.use(express.json({limit: "32kb"}));

app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({status: "ok"});
});
app.get("/docs.json", (_req, res) => {
  res.json(swaggerSpec);
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: "Ms Barbearia | API",
  swaggerOptions: {tagsSorter: "alpha"},
}));
app.use("/reserva", reservaRoutes);
app.use("/auth", authRoutes);
app.use("/minha-conta", minhaContaRoutes);
app.use("/clientes", autenticarAdmin, clientesRoutes);
app.use("/agendamentos", autenticarAdmin, agendamentosRoutes);
app.use(catalogoRoutes);
app.use((_req, res) => {
  res.status(404).json({mensagem: "Rota não encontrada."});
});
app.use(tratarErro);

const server = app.listen(env.PORT, "127.0.0.1", () => {
  console.log("API Ms Barbearia em http://127.0.0.1:" + env.PORT);
  console.log("Swagger em http://127.0.0.1:" + env.PORT + "/docs");
});

function fechar() {
  server.close(() => {
    void prisma.$disconnect();
  });
}

process.on("SIGINT", fechar);
process.on("SIGTERM", fechar);

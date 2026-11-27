CREATE TYPE "StatusAgendamento" AS ENUM ('AGENDADO', 'CONCLUIDO', 'CANCELADO');

CREATE TABLE "Administrador" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    CONSTRAINT "Administrador_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Cliente" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "email" TEXT,
    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Barbeiro" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "especialidade" TEXT NOT NULL,
    CONSTRAINT "Barbeiro_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Servico" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "precoCentavos" INTEGER NOT NULL,
    "duracao" INTEGER NOT NULL,
    CONSTRAINT "Servico_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Agendamento" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "barbeiroId" INTEGER NOT NULL,
    "servicoId" INTEGER NOT NULL,
    "data" TEXT NOT NULL,
    "hora" TEXT NOT NULL,
    "fimMinutos" INTEGER NOT NULL,
    "status" "StatusAgendamento" NOT NULL DEFAULT 'AGENDADO',
    CONSTRAINT "Agendamento_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Administrador_email_key" ON "Administrador"("email");
CREATE UNIQUE INDEX "Cliente_nome_telefone_key" ON "Cliente"("nome", "telefone");
CREATE UNIQUE INDEX "Barbeiro_nome_key" ON "Barbeiro"("nome");
CREATE UNIQUE INDEX "Servico_nome_key" ON "Servico"("nome");
CREATE INDEX "Agendamento_barbeiroId_data_hora_idx" ON "Agendamento"("barbeiroId", "data", "hora");
CREATE INDEX "Agendamento_data_hora_idx" ON "Agendamento"("data", "hora");

ALTER TABLE "Agendamento" ADD CONSTRAINT "Agendamento_clienteId_fkey"
    FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Agendamento" ADD CONSTRAINT "Agendamento_barbeiroId_fkey"
    FOREIGN KEY ("barbeiroId") REFERENCES "Barbeiro"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Agendamento" ADD CONSTRAINT "Agendamento_servicoId_fkey"
    FOREIGN KEY ("servicoId") REFERENCES "Servico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

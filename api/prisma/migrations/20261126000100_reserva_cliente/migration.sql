ALTER TABLE "Barbeiro" ADD COLUMN "aceitaReservasOnline" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "AgendamentoServico" (
    "agendamentoId" INTEGER NOT NULL,
    "servicoId" INTEGER NOT NULL,
    "ordem" INTEGER NOT NULL,
    "precoCentavos" INTEGER NOT NULL,
    "duracao" INTEGER NOT NULL,
    CONSTRAINT "AgendamentoServico_pkey" PRIMARY KEY ("agendamentoId", "servicoId")
);

CREATE UNIQUE INDEX "AgendamentoServico_agendamentoId_ordem_key" ON "AgendamentoServico"("agendamentoId", "ordem");
CREATE INDEX "AgendamentoServico_servicoId_idx" ON "AgendamentoServico"("servicoId");

ALTER TABLE "AgendamentoServico" ADD CONSTRAINT "AgendamentoServico_agendamentoId_fkey"
    FOREIGN KEY ("agendamentoId") REFERENCES "Agendamento"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AgendamentoServico" ADD CONSTRAINT "AgendamentoServico_servicoId_fkey"
    FOREIGN KEY ("servicoId") REFERENCES "Servico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

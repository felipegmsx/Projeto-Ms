-- AlterTable
ALTER TABLE "Agendamento" ADD COLUMN     "contaClienteId" INTEGER;

-- CreateTable
CREATE TABLE "ContaCliente" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,

    CONSTRAINT "ContaCliente_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ContaCliente_email_key" ON "ContaCliente"("email");

-- CreateIndex
CREATE INDEX "Agendamento_contaClienteId_idx" ON "Agendamento"("contaClienteId");

-- AddForeignKey
ALTER TABLE "Agendamento" ADD CONSTRAINT "Agendamento_contaClienteId_fkey" FOREIGN KEY ("contaClienteId") REFERENCES "ContaCliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

# Ms Barbearia

Site de agendamento online para a Ms Barbearia. O cliente escolhe os serviços, o barbeiro e um horário disponível. O resumo mostra o subtotal e o tempo estimado. Após validar nome, telefone com DDD e e-mail, o site simula o pagamento e registra a reserva no PostgreSQL.

O catálogo de preços, os horários e o pagamento fazem parte da demonstração. A simulação dispensa dados bancários e cobrança.

## Como rodar

Você precisa de Node.js 20.19+ na série 20 ou 22.12+ e do Docker com o Compose.

```sh
git clone https://github.com/felipegmsx/Projeto-Ms.git
cd Projeto-Ms
npm ci
docker compose up -d --wait
```

No PowerShell, copie a configuração de exemplo.

```powershell
Copy-Item api/.env.example api/.env
```

No macOS ou Linux, use este comando.

```sh
cp api/.env.example api/.env
```

Na raiz do projeto, aplique as migrações, carregue os dados de demonstração e inicie a aplicação.

```sh
npm run db:setup
npm run dev
```

- [Página inicial](http://127.0.0.1:5173/)
- [Agendamento](http://127.0.0.1:5173/agendamento)
- [Documentação da API no Swagger](http://127.0.0.1:3000/docs)

Se já tiver um PostgreSQL local, ajuste `DATABASE_URL` em `api/.env` para o banco escolhido. Depois de configurar o banco, `npm run build` compila o projeto.

## Estrutura

| Pasta | Responsabilidade |
| --- | --- |
| [`frontend/`](frontend) | Páginas em React e TypeScript com Vite, da apresentação à confirmação da reserva. |
| [`api/src/routes/`](api/src/routes) | Rotas Express e entrada da validação de dados. |
| [`api/src/controllers/`](api/src/controllers) | Leitura da requisição e envio da resposta HTTP. |
| [`api/src/services/`](api/src/services) | Cálculo de preço e duração, consulta de horários e bloqueio de reservas sobrepostas. |
| [`api/src/repositories/`](api/src/repositories) e [`api/prisma/`](api/prisma) | Persistência com Prisma e PostgreSQL, modelo, migrações e carga inicial. |
| [`shared/`](shared) | Validações Zod e tipos compartilhados pelo frontend e pela API. |

O projeto adapta a estrutura do [repositório Clínica Médica](https://github.com/douglasmeneses/clinicaMedica).

## Teste rápido no navegador

1. Na [página inicial](http://127.0.0.1:5173/), abra **F12 → Rede → Fetch/XHR**. Depois clique em **Agendar**.
2. Escolha **Corte clássico** e **Barba** para conferir o subtotal de **R$ 75,00** e a estimativa de **1 h**. Selecione um barbeiro, uma data futura e um horário. A requisição `GET /api/reserva/horarios` mostra a disponibilidade.
3. Preencha nome, telefone e e-mail fictícios, siga para o pagamento e clique em **Simular pagamento**. Na aba Rede, a requisição `POST /api/reserva` deve retornar HTTP **201** com o número da reserva e o status `SIMULADO`.
4. Abra um novo agendamento e consulte a mesma data, o mesmo barbeiro e os mesmos serviços. O horário confirmado deixa de aparecer.

Para verificar a API e a conexão com o PostgreSQL pela aba **Console** da página, digite o comando abaixo.

```js
fetch('/api/health').then(resposta => resposta.json()).then(console.log)
```

O resultado esperado é `{ status: 'ok' }`. A aba **Rede** mostra o status HTTP e os dados enviados e recebidos.

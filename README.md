# Ms Barbearia

[Vídeo da apresentação](https://youtu.be/_EJy8LMsEVs)

## Sobre o projeto

Sistema de agendamento para uma barbearia. No site, o cliente escolhe os serviços, o barbeiro e um horário disponível. O sistema calcula o subtotal e a duração estimada, coleta nome e telefone e registra a reserva após um pagamento simulado.

O agendamento fica disponível para visitantes e clientes com conta. Quem entra como cliente acompanha as reservas feitas com a própria conta em **Meus agendamentos**.

A mesma tela de login leva o administrador ao painel da equipe, onde ele gerencia clientes, barbeiros, serviços e agendamentos. Quem se cadastra pelo site recebe uma conta de cliente.

## Integrantes

| Nome completo | RGM | Contribuição no projeto |
| --- | --- | --- |
| Felipe Gabriel Mendes de Sousa | 42685940 | Desenvolvimento individual da interface, da API e do banco de dados. Documentação e apresentação em vídeo. |

## Como rodar do zero

Você precisa de Git, Node.js 20.19 ou superior na série 20, ou Node.js 22.12 ou superior, e Docker com o Compose. No Windows, abra o Docker Desktop e aguarde a inicialização antes de subir o banco. Se o PowerShell bloquear `npm.ps1`, troque `npm` por `npm.cmd` nos comandos abaixo.

### 1. Clone o projeto e instale as dependências

```sh
git clone https://github.com/felipegmsx/Projeto-Ms.git
cd Projeto-Ms
npm ci
```

O comando instala as dependências dos três pacotes do projeto a partir da raiz.

### 2. Suba o PostgreSQL

```sh
docker compose up -d --wait
```

O banco fica disponível em `127.0.0.1:5432`.

### 3. Crie o arquivo de configuração da API

No PowerShell, rode este comando na raiz do projeto.

```powershell
Copy-Item api/.env.example api/.env
```

No macOS ou Linux, rode este comando.

```sh
cp api/.env.example api/.env
```

Os valores do arquivo de exemplo já estão configurados para o PostgreSQL do Compose.

### 4. Aplique as migrations e carregue os dados de exemplo

```sh
npm run db:setup
```

Esse comando compila o pacote compartilhado, gera o Prisma Client, aplica as [migrations versionadas](api/prisma/migrations) e executa o [seed](api/prisma/seed.ts).

### 5. Inicie a API e o frontend

```sh
npm run dev
```

- [Site da barbearia](http://127.0.0.1:5173/)
- [Agendamento](http://127.0.0.1:5173/agendamento)
- [Login de cliente e administrador](http://127.0.0.1:5173/admin/login)
- [Cadastro de cliente](http://127.0.0.1:5173/admin/cadastro)
- [Meus agendamentos](http://127.0.0.1:5173/admin/minha-conta)
- [Painel da equipe](http://127.0.0.1:5173/admin/inicio)
- [Documentação da API no Swagger](http://127.0.0.1:3000/docs)

Para compilar os pacotes para produção, rode `npm run build` na raiz.

## Acesso de demonstração

Use a mesma tela de login para as duas contas criadas pelo seed. A conta de cliente já tem agendamentos de exemplo.

| Acesso | E-mail | Senha |
| --- | --- | --- |
| Administrador | `msadmin@gmail.com` | `msprojeto` |
| Cliente | `cliente@msbarbearia.example` | `MsCliente123` |

## Banco de dados

| Tabela | Relações e restrições |
| --- | --- |
| `Cliente` | Um cliente pode ter vários agendamentos. A combinação de `nome` e `telefone` é única. |
| `Barbeiro` | Um barbeiro pode atender vários agendamentos. O `nome` é único. |
| `Servico` | Um serviço pode aparecer como principal em vários agendamentos e em vários itens da reserva. O `nome` é único. |
| `Agendamento` | Cada agendamento aponta para um cliente, um barbeiro e um serviço principal pelas chaves estrangeiras `clienteId`, `barbeiroId` e `servicoId`. `contaClienteId` vincula a reserva à conta usada no agendamento, quando houver. |
| `AgendamentoServico` | Cada item aponta para um agendamento e um serviço pelas chaves estrangeiras `agendamentoId` e `servicoId`. Guarda o preço e a duração registrados no momento da reserva. |
| `ContaCliente` | Conta de acesso com `email` único e senha armazenada como hash bcrypt. Uma conta pode ter vários agendamentos. |
| `Administrador` | Usuário de acesso ao painel, com `email` único e senha armazenada como hash bcrypt. |

[Schema do banco no Prisma](api/prisma/schema.prisma)

## Estrutura do projeto

| Pacote | Responsabilidade |
| --- | --- |
| [`frontend`](frontend) | Interface em React, Vite e TypeScript, com Axios para chamar a API. |
| [`api`](api) | API em Node.js, Express e TypeScript, organizada em rotas, controllers, services e repositories. O Prisma acessa o PostgreSQL. |
| [`shared`](shared) | Tipos e schemas Zod usados no frontend e na API. |

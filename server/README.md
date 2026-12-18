# FinanceFlow — API

Backend em **NestJS + Prisma + PostgreSQL**, com autenticação **JWT** e documentação **Swagger**.

> Este diretório é o backend real do FinanceFlow. O front-end (na raiz do repositório)
> funciona hoje com uma camada de dados mockada; esta API implementa a mesma interface
> para substituí-la sem alterar a UI.

## Stack

NestJS · Prisma ORM · PostgreSQL · Passport JWT · class-validator · Swagger (OpenAPI).

## Rodando

```bash
cp .env.example .env            # configure DATABASE_URL e JWT_SECRET
npm install
npm run prisma:generate
npm run prisma:migrate          # cria as tabelas
npm run prisma:seed             # (opcional) dados iniciais
npm run start:dev               # http://localhost:3333
```

Documentação interativa em `http://localhost:3333/docs` (Swagger).

## Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/auth/register` | Cadastro |
| POST | `/api/auth/login` | Login (retorna `accessToken`) |
| GET | `/api/auth/me` | Usuário autenticado |
| GET/POST/PATCH/DELETE | `/api/transactions` | CRUD de transações (filtros + paginação) |
| GET/POST/PATCH/DELETE | `/api/accounts` | CRUD de contas |
| POST | `/api/accounts/transfer` | Transferência entre contas |
| GET/POST/PATCH/DELETE | `/api/goals` | CRUD de metas |
| POST | `/api/goals/:id/contribute` | Aporte em meta |
| GET | `/api/dashboard?month=YYYY-MM` | Resumo do dashboard |

Todas as rotas (exceto register/login) exigem `Authorization: Bearer <token>` e são
isoladas por usuário.

## Arquitetura

```
src/
  auth/         JWT (strategy, guard, decorator), register/login, bcrypt
  transactions/ CRUD + filtros + paginação
  accounts/     CRUD + transferências + saldo calculado
  goals/        CRUD + aportes
  dashboard/    agregações (receitas/despesas/evolução)
  prisma/       PrismaService global
prisma/
  schema.prisma modelos (User, Account, Category, Transaction, Goal)
  seed.ts
```

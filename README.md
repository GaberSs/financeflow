<div align="center">

# FinanceFlow

**Sistema de gestão financeira pessoal — dashboard, transações, contas e metas, com cara de produto SaaS.**

React + TypeScript, construído sobre a stack do padrão do portfólio: Vite, Tailwind, shadcn-style, React Router, TanStack Query, Zustand, React Hook Form e Zod.

[**▶ Demo ao vivo**](https://claude.ai/artifact/YXix57W7BcoyVWvWCmdCGx)

![React](https://img.shields.io/badge/React-19-087ea4)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Vite](https://img.shields.io/badge/Vite-8-646cff)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-v5-ff4154)
![Recharts](https://img.shields.io/badge/Recharts-charts-22b5bf)
![CI](https://github.com/GaberSs/financeflow/actions/workflows/ci.yml/badge.svg)

</div>

---

## Funcionalidades

- **Dashboard** — saldo total, receitas e despesas do mês com comparação ao período anterior, gráfico de evolução (área), distribuição de gastos por categoria (donut), últimas movimentações e resumo de contas.
- **Transações** — cadastro, edição e exclusão de receitas e despesas; filtros por período, tipo e categoria; busca com *debounce*; paginação; categorias e marcação de recorrência.
- **Contas** — contas bancárias, poupança, carteira e cartão com saldo calculado a partir das transações; transferências entre contas.
- **Metas** — metas de economia com valor-alvo, prazo, barra de progresso, percentual alcançado e aportes.
- **Autenticação** — tela de login e sessão persistida; rotas protegidas.
- **Qualidade de UX** — tema claro/escuro, responsividade (desktop, tablet, celular), estados de carregamento (*skeletons*), erro e vazio, e validação de formulários.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · componentes shadcn-style sobre Radix · React Router · **TanStack Query** (cache e estados de servidor) · **Zustand** (sessão e tema) · **React Hook Form + Zod** (formulários validados) · **Recharts** (gráficos) · lucide-react.

## Arquitetura

```
src/
  lib/
    api.ts        camada de dados tipada (mock) com store em memória,
                  persistência local, seed realista e delays assíncronos
    format.ts     formatação de moeda (BRL) e datas
  hooks/
    queries.ts    hooks do TanStack Query (queries + mutations)
  store.ts        Zustand: sessão e tema
  components/
    ui/           kit shadcn-style (button, card, input, select, dialog, …)
    layout/       AppLayout (sidebar responsiva, topbar, guarda de rota)
    charts.tsx    gráficos Recharts
    TransactionDialog.tsx   formulário validado (RHF + Zod)
  pages/          Login, Dashboard, Transactions, Accounts, Goals
  App.tsx         Router + providers + tema + proteção de rotas
```

A camada `lib/api.ts` isola o acesso a dados atrás de uma interface tipada. Nesta versão ela roda **em memória no navegador** (com persistência em `localStorage`) para que o demo seja interativo sem backend. Trocá-la por chamadas HTTP reais é uma mudança localizada — a UI, os hooks de dados e os formulários não mudam.

## Backend (NestJS + Prisma)

O backend real está em [`server/`](./server): **NestJS + Prisma + PostgreSQL**, com autenticação **JWT**, validação (class-validator) e documentação **Swagger** em `/docs`. Ele implementa a mesma interface da camada mock (auth, transações, contas, metas, dashboard), isolando dados por usuário, pronto para substituir o mock sem alterar a UI. Veja o [README do server](./server/README.md) para rodar.

## Rodando

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build de produção em dist/
npm run test       # testes unitários (Vitest)
npm run typecheck  # checagem de tipos
npm run lint       # lint
```

Credenciais do demo já vêm preenchidas na tela de login — é só entrar.

## Qualidade

- **Testes** com Vitest + Testing Library (camada de dados, utilitários e componentes).
- **CI** com GitHub Actions: lint, type check, testes e build a cada push/PR (`.github/workflows/ci.yml`).
- Tipagem estrita, componentes reutilizáveis e separação entre interface, dados e regras.

## Próximos passos

- Conectar o front-end à API (`VITE_API_URL`) substituindo a camada mock.
- Testes E2E (Playwright) dos fluxos principais.
- Transações recorrentes com geração automática.

## Licença

MIT

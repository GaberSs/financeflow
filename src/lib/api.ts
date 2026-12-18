import { todayISO } from '@/lib/format';

/* ---------------- Types ---------------- */
export type TxKind = 'income' | 'expense' | 'transfer_in' | 'transfer_out';
export type AccountType = 'checking' | 'savings' | 'wallet' | 'credit';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  color: string;
}
export interface Category {
  id: string;
  name: string;
  kind: 'income' | 'expense';
  color: string;
}
export interface Transaction {
  id: string;
  description: string;
  amount: number; // always positive
  kind: TxKind;
  categoryId: string | null;
  accountId: string;
  date: string; // YYYY-MM-DD
  recurring: boolean;
}
export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  deadline: string;
  color: string;
}
interface DB {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  goals: Goal[];
}

/* ---------------- Store ---------------- */
const KEY = 'financeflow-db';
const uid = (p: string) => p + '_' + Math.random().toString(36).slice(2, 9);
const delay = <T>(value: T, ms = 320) => new Promise<T>((r) => setTimeout(() => r(value), ms));

function seed(): DB {
  const accounts: Account[] = [
    { id: 'acc_main', name: 'Conta Corrente', type: 'checking', initialBalance: 3200, color: '#059669' },
    { id: 'acc_save', name: 'Poupança', type: 'savings', initialBalance: 12000, color: '#6366f1' },
    { id: 'acc_wallet', name: 'Carteira', type: 'wallet', initialBalance: 180, color: '#f59e0b' },
    { id: 'acc_card', name: 'Cartão Nubank', type: 'credit', initialBalance: 0, color: '#a855f7' },
  ];
  const categories: Category[] = [
    { id: 'c_salary', name: 'Salário', kind: 'income', color: '#059669' },
    { id: 'c_freela', name: 'Freelance', kind: 'income', color: '#10b981' },
    { id: 'c_invest', name: 'Investimentos', kind: 'income', color: '#14b8a6' },
    { id: 'c_food', name: 'Alimentação', kind: 'expense', color: '#e11d48' },
    { id: 'c_home', name: 'Moradia', kind: 'expense', color: '#f43f5e' },
    { id: 'c_transport', name: 'Transporte', kind: 'expense', color: '#fb7185' },
    { id: 'c_fun', name: 'Lazer', kind: 'expense', color: '#f59e0b' },
    { id: 'c_health', name: 'Saúde', kind: 'expense', color: '#8b5cf6' },
    { id: 'c_shopping', name: 'Compras', kind: 'expense', color: '#ec4899' },
    { id: 'c_sub', name: 'Assinaturas', kind: 'expense', color: '#06b6d4' },
  ];

  // Deterministic-ish generator for the last 6 months
  const transactions: Transaction[] = [];
  const now = new Date();
  const pick = <T>(arr: T[], n: number) => arr[n % arr.length];
  const expenseCats = categories.filter((c) => c.kind === 'expense');
  const descByCat: Record<string, string[]> = {
    c_food: ['Mercado', 'Restaurante', 'iFood', 'Padaria', 'Cafeteria'],
    c_home: ['Aluguel', 'Condomínio', 'Luz', 'Internet', 'Água'],
    c_transport: ['Uber', 'Gasolina', 'Metrô', 'Estacionamento'],
    c_fun: ['Cinema', 'Bar', 'Show', 'Viagem'],
    c_health: ['Farmácia', 'Academia', 'Consulta'],
    c_shopping: ['Amazon', 'Roupas', 'Eletrônico'],
    c_sub: ['Netflix', 'Spotify', 'iCloud', 'ChatGPT Plus'],
  };

  let seqn = 0;
  for (let m = 5; m >= 0; m--) {
    const base = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const ym = base.toISOString().slice(0, 7);
    // salary
    transactions.push({ id: uid('tx'), description: 'Salário FPF', amount: 7800, kind: 'income', categoryId: 'c_salary', accountId: 'acc_main', date: ym + '-05', recurring: true });
    if (m % 2 === 0)
      transactions.push({ id: uid('tx'), description: 'Projeto freelance', amount: 1200 + (m * 130), kind: 'income', categoryId: 'c_freela', accountId: 'acc_main', date: ym + '-18', recurring: false });
    transactions.push({ id: uid('tx'), description: 'Rendimento poupança', amount: 70 + m * 4, kind: 'income', categoryId: 'c_invest', accountId: 'acc_save', date: ym + '-28', recurring: true });
    // ~10 expenses
    for (let i = 0; i < 10; i++) {
      const cat = pick(expenseCats, seqn + i);
      const descs = descByCat[cat.id] ?? ['Despesa'];
      const day = String(2 + ((seqn * 7 + i * 3) % 26)).padStart(2, '0');
      const amount = cat.id === 'c_home' ? 1400 - i * 30 : 40 + ((seqn * 13 + i * 29) % 320);
      transactions.push({
        id: uid('tx'),
        description: pick(descs, i),
        amount: Math.round(amount),
        kind: 'expense',
        categoryId: cat.id,
        accountId: pick(['acc_main', 'acc_card', 'acc_wallet'], i) as string,
        date: ym + '-' + day,
        recurring: cat.id === 'c_sub' || cat.id === 'c_home',
      });
      seqn++;
    }
  }

  const goals: Goal[] = [
    { id: uid('g'), name: 'Reserva de emergência', target: 30000, saved: 18500, deadline: todayISO().slice(0, 4) + '-12-31', color: '#059669' },
    { id: uid('g'), name: 'Viagem Europa', target: 15000, saved: 4200, deadline: (now.getFullYear() + 1) + '-07-01', color: '#6366f1' },
    { id: uid('g'), name: 'MacBook novo', target: 12000, saved: 9000, deadline: (now.getFullYear() + 1) + '-03-01', color: '#a855f7' },
  ];

  return { accounts, categories, transactions, goals };
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  const db = seed();
  save(db);
  return db;
}
function save(db: DB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* ignore */
  }
}
let db = load();
const persist = () => save(db);

/* ---------------- Helpers ---------------- */
const signed = (t: Transaction) => (t.kind === 'income' || t.kind === 'transfer_in' ? t.amount : -t.amount);

export function accountBalance(accountId: string): number {
  const acc = db.accounts.find((a) => a.id === accountId);
  const base = acc?.initialBalance ?? 0;
  return base + db.transactions.filter((t) => t.accountId === accountId).reduce((s, t) => s + signed(t), 0);
}

/* ---------------- API ---------------- */
export interface Session {
  name: string;
  email: string;
}

export const api = {
  async login(email: string): Promise<Session> {
    return delay({ name: 'Gabriel', email }, 500);
  },

  async getAccounts() {
    return delay(db.accounts.map((a) => ({ ...a, balance: accountBalance(a.id) })));
  },
  async createAccount(dto: Omit<Account, 'id'>) {
    const acc = { ...dto, id: uid('acc') };
    db.accounts.push(acc);
    persist();
    return delay(acc);
  },
  async updateAccount(id: string, dto: Partial<Account>) {
    db.accounts = db.accounts.map((a) => (a.id === id ? { ...a, ...dto } : a));
    persist();
    return delay(db.accounts.find((a) => a.id === id)!);
  },
  async deleteAccount(id: string) {
    db.accounts = db.accounts.filter((a) => a.id !== id);
    db.transactions = db.transactions.filter((t) => t.accountId !== id);
    persist();
    return delay(true);
  },
  async transfer(fromId: string, toId: string, amount: number, date: string) {
    const link = uid('tr');
    db.transactions.push(
      { id: uid('tx'), description: 'Transferência enviada', amount, kind: 'transfer_out', categoryId: null, accountId: fromId, date, recurring: false },
      { id: link, description: 'Transferência recebida', amount, kind: 'transfer_in', categoryId: null, accountId: toId, date, recurring: false },
    );
    persist();
    return delay(true);
  },

  async getCategories(kind?: 'income' | 'expense') {
    return delay(kind ? db.categories.filter((c) => c.kind === kind) : db.categories);
  },

  async getTransactions(params: {
    month?: string;
    type?: 'all' | 'income' | 'expense';
    categoryId?: string;
    accountId?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }) {
    let rows = [...db.transactions];
    if (params.month) rows = rows.filter((t) => t.date.startsWith(params.month!));
    if (params.type && params.type !== 'all') rows = rows.filter((t) => t.kind === params.type);
    if (params.categoryId) rows = rows.filter((t) => t.categoryId === params.categoryId);
    if (params.accountId) rows = rows.filter((t) => t.accountId === params.accountId);
    if (params.search) {
      const q = params.search.toLowerCase();
      rows = rows.filter((t) => t.description.toLowerCase().includes(q));
    }
    rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const total = rows.length;
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 10;
    const items = rows.slice((page - 1) * pageSize, page * pageSize);
    return delay({ items, total });
  },
  async createTransaction(dto: Omit<Transaction, 'id'>) {
    const tx = { ...dto, id: uid('tx') };
    db.transactions.push(tx);
    persist();
    return delay(tx);
  },
  async updateTransaction(id: string, dto: Partial<Transaction>) {
    db.transactions = db.transactions.map((t) => (t.id === id ? { ...t, ...dto } : t));
    persist();
    return delay(db.transactions.find((t) => t.id === id)!);
  },
  async deleteTransaction(id: string) {
    db.transactions = db.transactions.filter((t) => t.id !== id);
    persist();
    return delay(true);
  },

  async getGoals() {
    return delay([...db.goals]);
  },
  async createGoal(dto: Omit<Goal, 'id'>) {
    const g = { ...dto, id: uid('g') };
    db.goals.push(g);
    persist();
    return delay(g);
  },
  async updateGoal(id: string, dto: Partial<Goal>) {
    db.goals = db.goals.map((g) => (g.id === id ? { ...g, ...dto } : g));
    persist();
    return delay(db.goals.find((g) => g.id === id)!);
  },
  async deleteGoal(id: string) {
    db.goals = db.goals.filter((g) => g.id !== id);
    persist();
    return delay(true);
  },
  async contributeGoal(id: string, amount: number) {
    db.goals = db.goals.map((g) => (g.id === id ? { ...g, saved: Math.min(g.target, g.saved + amount) } : g));
    persist();
    return delay(db.goals.find((g) => g.id === id)!);
  },

  async getDashboard(month: string) {
    const prev = (() => {
      const [y, m] = month.split('-').map(Number);
      return new Date(y, m - 2, 1).toISOString().slice(0, 7);
    })();
    const sum = (ym: string, kind: 'income' | 'expense') =>
      db.transactions.filter((t) => t.date.startsWith(ym) && t.kind === kind).reduce((s, t) => s + t.amount, 0);

    const income = sum(month, 'income');
    const expense = sum(month, 'expense');
    const balance = db.accounts.reduce((s, a) => s + accountBalance(a.id), 0);

    const byCategory = db.categories
      .filter((c) => c.kind === 'expense')
      .map((c) => ({
        category: c.name,
        color: c.color,
        total: db.transactions.filter((t) => t.date.startsWith(month) && t.categoryId === c.id).reduce((s, t) => s + t.amount, 0),
      }))
      .filter((x) => x.total > 0)
      .sort((a, b) => b.total - a.total);

    const evolution: { month: string; income: number; expense: number }[] = [];
    const [cy, cm] = month.split('-').map(Number);
    for (let i = 5; i >= 0; i--) {
      const d = new Date(cy, cm - 1 - i, 1).toISOString().slice(0, 7);
      evolution.push({ month: d, income: sum(d, 'income'), expense: sum(d, 'expense') });
    }

    const recent = [...db.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);

    return delay({ income, expense, balance, prevIncome: sum(prev, 'income'), prevExpense: sum(prev, 'expense'), byCategory, evolution, recent });
  },

  async getReport(scope: 'month' | 'year', period: string) {
    const inPeriod = (t: Transaction) => (scope === 'month' ? t.date.startsWith(period) : t.date.startsWith(period + '-'));
    const rows = db.transactions.filter(inPeriod);
    const income = rows.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = rows.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);

    const byCategory = db.categories
      .map((c) => ({
        category: c.name,
        kind: c.kind,
        color: c.color,
        total: rows.filter((t) => t.categoryId === c.id).reduce((s, t) => s + t.amount, 0),
      }))
      .filter((x) => x.total > 0)
      .sort((a, b) => b.total - a.total);

    const byMonth: { month: string; income: number; expense: number }[] = [];
    if (scope === 'year') {
      for (let m = 1; m <= 12; m++) {
        const ym = `${period}-${String(m).padStart(2, '0')}`;
        byMonth.push({
          month: ym,
          income: db.transactions.filter((t) => t.date.startsWith(ym) && t.kind === 'income').reduce((s, t) => s + t.amount, 0),
          expense: db.transactions.filter((t) => t.date.startsWith(ym) && t.kind === 'expense').reduce((s, t) => s + t.amount, 0),
        });
      }
    }

    const transactions = rows
      .map((t) => ({ ...t, categoryName: db.categories.find((c) => c.id === t.categoryId)?.name ?? '—', accountName: db.accounts.find((a) => a.id === t.accountId)?.name ?? '—' }))
      .sort((a, b) => (a.date < b.date ? 1 : -1));

    return delay({ scope, period, income, expense, balance: income - expense, byCategory, byMonth, transactions });
  },

  reset() {
    db = seed();
    save(db);
  },
};

export type ReportData = Awaited<ReturnType<typeof api.getReport>>;

export type DashboardData = Awaited<ReturnType<typeof api.getDashboard>>;
export type AccountWithBalance = Account & { balance: number };

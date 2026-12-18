import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async summary(userId: string, month: string) {
    const [y, m] = month.split('-').map(Number);
    const range = (ym: string) => {
      const [yy, mm] = ym.split('-').map(Number);
      return { gte: new Date(yy, mm - 1, 1), lt: new Date(yy, mm, 1) };
    };
    const sum = async (ym: string, kind: 'income' | 'expense') => {
      const r = await this.prisma.transaction.aggregate({ _sum: { amount: true }, where: { userId, kind, date: range(ym) } });
      return Number(r._sum.amount ?? 0);
    };

    const prev = new Date(y, m - 2, 1).toISOString().slice(0, 7);
    const income = await sum(month, 'income');
    const expense = await sum(month, 'expense');

    const accounts = await this.prisma.account.findMany({ where: { userId }, include: { transactions: true } });
    const balance = accounts.reduce(
      (s, a) => s + Number(a.initialBalance) + a.transactions.reduce((ss, t) => ss + (t.kind === 'income' || t.kind === 'transfer_in' ? Number(t.amount) : -Number(t.amount)), 0),
      0,
    );

    const evolution: { month: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(y, m - 1 - i, 1).toISOString().slice(0, 7);
      evolution.push({ month: d, income: await sum(d, 'income'), expense: await sum(d, 'expense') });
    }

    const recent = await this.prisma.transaction.findMany({ where: { userId }, orderBy: { date: 'desc' }, take: 6 });
    return { income, expense, balance, prevIncome: await sum(prev, 'income'), prevExpense: await sum(prev, 'expense'), evolution, recent };
  }
}

import { beforeEach, describe, expect, it } from 'vitest';
import { api } from '@/lib/api';
import { currentMonth } from '@/lib/format';

describe('api (mock data layer)', () => {
  beforeEach(() => {
    localStorage.clear();
    api.reset();
  });

  it('seeds accounts with computed balances', async () => {
    const accounts = await api.getAccounts();
    expect(accounts.length).toBeGreaterThan(0);
    accounts.forEach((a) => expect(typeof a.balance).toBe('number'));
  });

  it('returns a coherent dashboard', async () => {
    const d = await api.getDashboard(currentMonth());
    expect(d.income).toBeGreaterThanOrEqual(0);
    expect(d.expense).toBeGreaterThanOrEqual(0);
    expect(d.evolution).toHaveLength(6);
  });

  it('creates and deletes a transaction', async () => {
    const before = (await api.getTransactions({})).total;
    const tx = await api.createTransaction({
      description: 'Teste',
      amount: 100,
      kind: 'expense',
      categoryId: 'c_food',
      accountId: 'acc_main',
      date: currentMonth() + '-10',
      recurring: false,
    });
    expect((await api.getTransactions({})).total).toBe(before + 1);
    await api.deleteTransaction(tx.id);
    expect((await api.getTransactions({})).total).toBe(before);
  });

  it('filters transactions by type', async () => {
    const { items } = await api.getTransactions({ type: 'income' });
    expect(items.every((t) => t.kind === 'income')).toBe(true);
  });

  it('contributes to a goal without exceeding the target', async () => {
    const goals = await api.getGoals();
    const g = goals[0];
    const updated = await api.contributeGoal(g.id, g.target * 2);
    expect(updated.saved).toBeLessThanOrEqual(g.target);
  });
});

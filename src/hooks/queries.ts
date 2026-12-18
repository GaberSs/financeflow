import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type Account, type Goal, type Transaction } from '@/lib/api';

const invalidateAll = (qc: ReturnType<typeof useQueryClient>) => {
  qc.invalidateQueries({ queryKey: ['dashboard'] });
  qc.invalidateQueries({ queryKey: ['transactions'] });
  qc.invalidateQueries({ queryKey: ['accounts'] });
  qc.invalidateQueries({ queryKey: ['goals'] });
};

export const useDashboard = (month: string) =>
  useQuery({ queryKey: ['dashboard', month], queryFn: () => api.getDashboard(month) });

export const useAccounts = () => useQuery({ queryKey: ['accounts'], queryFn: () => api.getAccounts() });

export const useCategories = (kind?: 'income' | 'expense') =>
  useQuery({ queryKey: ['categories', kind ?? 'all'], queryFn: () => api.getCategories(kind) });

export interface TxParams {
  month?: string;
  type?: 'all' | 'income' | 'expense';
  categoryId?: string;
  accountId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}
export const useTransactions = (params: TxParams) =>
  useQuery({ queryKey: ['transactions', params], queryFn: () => api.getTransactions(params) });

export const useGoals = () => useQuery({ queryKey: ['goals'], queryFn: () => api.getGoals() });

export const useReport = (scope: 'month' | 'year', period: string) =>
  useQuery({ queryKey: ['report', scope, period], queryFn: () => api.getReport(scope, period) });

/* --- mutations --- */
export function useTxMutations() {
  const qc = useQueryClient();
  const done = () => invalidateAll(qc);
  return {
    create: useMutation({ mutationFn: (dto: Omit<Transaction, 'id'>) => api.createTransaction(dto), onSuccess: done }),
    update: useMutation({ mutationFn: (v: { id: string; dto: Partial<Transaction> }) => api.updateTransaction(v.id, v.dto), onSuccess: done }),
    remove: useMutation({ mutationFn: (id: string) => api.deleteTransaction(id), onSuccess: done }),
  };
}

export function useAccountMutations() {
  const qc = useQueryClient();
  const done = () => invalidateAll(qc);
  return {
    create: useMutation({ mutationFn: (dto: Omit<Account, 'id'>) => api.createAccount(dto), onSuccess: done }),
    update: useMutation({ mutationFn: (v: { id: string; dto: Partial<Account> }) => api.updateAccount(v.id, v.dto), onSuccess: done }),
    remove: useMutation({ mutationFn: (id: string) => api.deleteAccount(id), onSuccess: done }),
    transfer: useMutation({ mutationFn: (v: { fromId: string; toId: string; amount: number; date: string }) => api.transfer(v.fromId, v.toId, v.amount, v.date), onSuccess: done }),
  };
}

export function useGoalMutations() {
  const qc = useQueryClient();
  const done = () => invalidateAll(qc);
  return {
    create: useMutation({ mutationFn: (dto: Omit<Goal, 'id'>) => api.createGoal(dto), onSuccess: done }),
    update: useMutation({ mutationFn: (v: { id: string; dto: Partial<Goal> }) => api.updateGoal(v.id, v.dto), onSuccess: done }),
    remove: useMutation({ mutationFn: (id: string) => api.deleteGoal(id), onSuccess: done }),
    contribute: useMutation({ mutationFn: (v: { id: string; amount: number }) => api.contributeGoal(v.id, v.amount), onSuccess: done }),
  };
}

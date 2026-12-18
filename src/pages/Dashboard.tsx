import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { brl, currentMonth, formatDate } from '@/lib/format';
import { useAccounts, useDashboard } from '@/hooks/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton, ErrorState } from '@/components/ui/misc';
import { CategoryDonut, EvolutionChart } from '@/components/charts';
import { MonthSelect } from '@/components/MonthSelect';

function pct(curr: number, prev: number) {
  if (!prev) return null;
  return ((curr - prev) / prev) * 100;
}

function StatCard({ title, value, icon, trend, accent }: { title: string; value: string; icon: React.ReactNode; trend?: number | null; accent?: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{title}</span>
          <span className="grid size-8 place-items-center rounded-lg bg-muted" style={{ color: accent }}>{icon}</span>
        </div>
        <p className="tabular text-2xl font-semibold" style={{ color: accent }}>{value}</p>
        {trend != null && (
          <span className={'flex items-center gap-1 text-xs ' + (trend >= 0 ? 'text-[var(--income)]' : 'text-[var(--expense)]')}>
            {trend >= 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
            {Math.abs(trend).toFixed(1)}% vs. mês anterior
          </span>
        )}
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  const [month, setMonth] = useState(currentMonth());
  const { data, isLoading, isError, refetch } = useDashboard(month);
  const { data: accounts } = useAccounts();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Visão geral das suas finanças.</p>
        </div>
        <MonthSelect value={month} onChange={setMonth} />
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Saldo total" value={brl(data.balance)} icon={<Wallet className="size-4" />} accent="var(--primary)" />
            <StatCard title="Receitas" value={brl(data.income)} icon={<TrendingUp className="size-4" />} accent="var(--income)" trend={pct(data.income, data.prevIncome)} />
            <StatCard title="Despesas" value={brl(data.expense)} icon={<TrendingDown className="size-4" />} accent="var(--expense)" trend={pct(data.expense, data.prevExpense) != null ? -pct(data.expense, data.prevExpense)! : null} />
            <StatCard title="Economia no mês" value={brl(data.income - data.expense)} icon={<PiggyBank className="size-4" />} />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-base">Evolução financeira</CardTitle></CardHeader>
              <CardContent><EvolutionChart data={data.evolution} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Gastos por categoria</CardTitle></CardHeader>
              <CardContent>
                {data.byCategory.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">Sem despesas neste mês.</p>
                ) : (
                  <>
                    <CategoryDonut data={data.byCategory} />
                    <div className="mt-2 flex flex-col gap-1.5">
                      {data.byCategory.slice(0, 5).map((c) => (
                        <div key={c.category} className="flex items-center gap-2 text-sm">
                          <span className="size-2.5 rounded-full" style={{ background: c.color }} />
                          <span className="flex-1 truncate">{c.category}</span>
                          <span className="tabular text-muted-foreground">{brl(c.total)}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-base">Últimas movimentações</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-1">
                {data.recent.map((t) => {
                  const income = t.kind === 'income' || t.kind === 'transfer_in';
                  return (
                    <div key={t.id} className="flex items-center gap-3 rounded-md px-1 py-2">
                      <span className={'grid size-9 place-items-center rounded-lg ' + (income ? 'bg-[var(--income)]/12 text-[var(--income)]' : 'bg-[var(--expense)]/12 text-[var(--expense)]')}>
                        {income ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{t.description}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(t.date)}</p>
                      </div>
                      <span className={'tabular text-sm font-medium ' + (income ? 'text-[var(--income)]' : 'text-[var(--expense)]')}>
                        {income ? '+' : '−'} {brl(t.amount)}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Contas</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-2">
                {(accounts ?? []).map((a) => (
                  <div key={a.id} className="flex items-center gap-2.5">
                    <span className="size-2.5 rounded-full" style={{ background: a.color }} />
                    <span className="flex-1 truncate text-sm">{a.name}</span>
                    <span className="tabular text-sm font-medium">{brl(a.balance)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

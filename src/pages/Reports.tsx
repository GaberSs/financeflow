import { useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, FileText } from 'lucide-react';
import { brl, compactBrl, currentMonth, monthLabel } from '@/lib/format';
import { exportCsv, exportPdf } from '@/lib/export';
import { useReport } from '@/hooks/queries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { Progress } from '@/components/ui/progress';
import { MonthSelect } from '@/components/MonthSelect';

const YEARS = Array.from({ length: 3 }).map((_, i) => String(new Date().getFullYear() - i));

export function Reports() {
  const [scope, setScope] = useState<'month' | 'year'>('month');
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(YEARS[0]);
  const period = scope === 'month' ? month : year;
  const { data, isLoading, isError, refetch } = useReport(scope, period);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Relatórios</h1>
          <p className="text-sm text-muted-foreground">Resumo financeiro do período, com exportação.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border p-0.5 text-xs">
            {(['month', 'year'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setScope(s)}
                className={'rounded-md px-3 py-1 font-medium transition-colors ' + (scope === s ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
              >
                {s === 'month' ? 'Mensal' : 'Anual'}
              </button>
            ))}
          </div>
          {scope === 'month' ? (
            <MonthSelect value={month} onChange={setMonth} />
          ) : (
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>{YEARS.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
            </Select>
          )}
          <Button variant="outline" disabled={!data} onClick={() => data && exportCsv(data)}><Download className="size-4" /> CSV</Button>
          <Button variant="outline" disabled={!data} onClick={() => data && exportPdf(data)}><FileText className="size-4" /> PDF</Button>
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : data.transactions.length === 0 ? (
        <EmptyState icon={<FileText className="size-8" />} title="Sem dados no período" description="Selecione outro período para ver o relatório." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Receitas</p><p className="tabular mt-1 text-2xl font-semibold text-[var(--income)]">{brl(data.income)}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Despesas</p><p className="tabular mt-1 text-2xl font-semibold text-[var(--expense)]">{brl(data.expense)}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Saldo do período</p><p className="tabular mt-1 text-2xl font-semibold">{brl(data.balance)}</p></CardContent></Card>
          </div>

          {scope === 'year' && (
            <Card>
              <CardHeader><CardTitle className="text-base">Receitas e despesas por mês</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={data.byMonth.map((m) => ({ ...m, label: monthLabel(m.month) }))} margin={{ left: 4, right: 8 }}>
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <YAxis width={46} tickFormatter={compactBrl} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <Tooltip cursor={{ fill: 'transparent' }} formatter={((v: number) => brl(v)) as never} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--popover)' }} />
                    <Bar dataKey="income" name="Receitas" fill="var(--income)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Despesas" fill="var(--expense)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-base">Por categoria</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-3">
              {data.byCategory.map((c) => {
                const total = c.kind === 'income' ? data.income : data.expense;
                const pct = total ? (c.total / total) * 100 : 0;
                return (
                  <div key={c.category} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: c.color }} />{c.category}</span>
                      <span className="tabular text-muted-foreground">{brl(c.total)} · {pct.toFixed(0)}%</span>
                    </div>
                    <Progress value={pct} color={c.color} />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

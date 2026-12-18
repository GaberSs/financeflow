import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { brl, compactBrl, monthLabel } from '@/lib/format';

const cssVar = (name: string) =>
  typeof window !== 'undefined' ? getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888' : '#888';

function TooltipBox({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-xl">
      {label && <p className="mb-1 font-medium">{label}</p>}
      {payload.map((p: any) => (
        <p key={p.name} className="tabular" style={{ color: p.color || p.fill }}>
          {p.name}: {brl(p.value)}
        </p>
      ))}
    </div>
  );
}

export function EvolutionChart({ data }: { data: { month: string; income: number; expense: number }[] }) {
  const income = cssVar('--income');
  const expense = cssVar('--expense');
  const rows = data.map((d) => ({ ...d, label: monthLabel(d.month) }));
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={rows} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={income} stopOpacity={0.35} />
            <stop offset="100%" stopColor={income} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={expense} stopOpacity={0.3} />
            <stop offset="100%" stopColor={expense} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: cssVar('--muted-foreground') }} />
        <YAxis width={46} tickFormatter={compactBrl} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: cssVar('--muted-foreground') }} />
        <Tooltip content={<TooltipBox />} />
        <Area type="monotone" dataKey="income" name="Receitas" stroke={income} strokeWidth={2} fill="url(#gi)" />
        <Area type="monotone" dataKey="expense" name="Despesas" stroke={expense} strokeWidth={2} fill="url(#ge)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CategoryDonut({ data }: { data: { category: string; color: string; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={230}>
      <PieChart>
        <Pie data={data} dataKey="total" nameKey="category" innerRadius={58} outerRadius={92} paddingAngle={2} strokeWidth={0}>
          {data.map((d) => (
            <Cell key={d.category} fill={d.color} />
          ))}
        </Pie>
        <Tooltip content={<TooltipBox />} />
      </PieChart>
    </ResponsiveContainer>
  );
}

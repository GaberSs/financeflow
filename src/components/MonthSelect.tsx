import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const MONTHS = Array.from({ length: 8 }).map((_, i) => {
  const d = new Date();
  d.setMonth(d.getMonth() - i, 1);
  const value = d.toISOString().slice(0, 7);
  const label = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return { value, label: label.charAt(0).toUpperCase() + label.slice(1) };
});

export function MonthSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
      <SelectContent>
        {MONTHS.map((m) => (
          <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { todayISO } from '@/lib/format';
import type { AccountWithBalance, Category, Transaction } from '@/lib/api';
import { useTxMutations } from '@/hooks/queries';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const schema = z.object({
  description: z.string().min(2, 'Descreva a transação'),
  amount: z.number().positive('Informe um valor maior que zero'),
  kind: z.enum(['income', 'expense']),
  categoryId: z.string().min(1, 'Selecione uma categoria'),
  accountId: z.string().min(1, 'Selecione uma conta'),
  date: z.string().min(1, 'Informe a data'),
  recurring: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing?: Transaction | null;
  accounts: AccountWithBalance[];
  categories: Category[];
}

export function TransactionDialog({ open, onOpenChange, editing, accounts, categories }: Props) {
  const { create, update } = useTxMutations();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { kind: 'expense', date: todayISO(), categoryId: '', accountId: '' },
  });

  const kind = watch('kind');
  const availableCats = categories.filter((c) => c.kind === kind);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      reset({
        description: editing.description,
        amount: editing.amount,
        kind: editing.kind === 'income' ? 'income' : 'expense',
        categoryId: editing.categoryId ?? '',
        accountId: editing.accountId,
        date: editing.date,
        recurring: editing.recurring,
      });
    } else {
      reset({ description: '', amount: undefined as unknown as number, kind: 'expense', categoryId: '', accountId: accounts[0]?.id ?? '', date: todayISO(), recurring: false });
    }
  }, [open, editing, accounts, reset]);

  const onSubmit = async (v: FormValues) => {
    const payload = { ...v, recurring: v.recurring ?? false };
    if (editing) await update.mutateAsync({ id: editing.id, dto: payload });
    else await create.mutateAsync(payload);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? 'Editar transação' : 'Nova transação'}</DialogTitle>
          <DialogDescription>Registre uma receita ou despesa.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <div className="grid grid-cols-2 gap-2">
            {(['expense', 'income'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => { setValue('kind', k); setValue('categoryId', ''); }}
                className={
                  'rounded-md border px-3 py-2 text-sm font-medium transition-colors ' +
                  (kind === k
                    ? k === 'income'
                      ? 'border-[var(--income)] bg-[var(--income)]/10 text-[var(--income)]'
                      : 'border-[var(--expense)] bg-[var(--expense)]/10 text-[var(--expense)]'
                    : 'border-border text-muted-foreground hover:bg-muted/50')
                }
              >
                {k === 'income' ? 'Receita' : 'Despesa'}
              </button>
            ))}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="desc">Descrição</Label>
            <Input id="desc" placeholder="Ex.: Mercado, Salário…" {...register('description')} />
            {errors.description && <p className="text-xs text-[var(--expense)]">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="amount">Valor (R$)</Label>
              <Input id="amount" type="number" step="0.01" placeholder="0,00" {...register('amount', { valueAsNumber: true })} />
              {errors.amount && <p className="text-xs text-[var(--expense)]">{errors.amount.message}</p>}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="date">Data</Label>
              <Input id="date" type="date" {...register('date')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label>Categoria</Label>
              <Select value={watch('categoryId')} onValueChange={(v) => setValue('categoryId', v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>
                  {availableCats.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoryId && <p className="text-xs text-[var(--expense)]">{errors.categoryId.message}</p>}
            </div>
            <div className="grid gap-1.5">
              <Label>Conta</Label>
              <Select value={watch('accountId')} onValueChange={(v) => setValue('accountId', v, { shouldValidate: true })}>
                <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>
                  {accounts.map((a) => (
                    <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.accountId && <p className="text-xs text-[var(--expense)]">{errors.accountId.message}</p>}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-[var(--primary)]" {...register('recurring')} />
            Transação recorrente (repete todo mês)
          </label>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Salvando…' : 'Salvar'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

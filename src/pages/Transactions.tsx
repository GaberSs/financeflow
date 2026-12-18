import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, MoreHorizontal, Pencil, Plus, Receipt, Search, Trash2 } from 'lucide-react';
import { brl, currentMonth, formatDate } from '@/lib/format';
import type { Transaction } from '@/lib/api';
import { useAccounts, useCategories, useTransactions, useTxMutations } from '@/hooks/queries';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MonthSelect } from '@/components/MonthSelect';
import { TransactionDialog } from '@/components/TransactionDialog';

const PAGE_SIZE = 8;

export function Transactions() {
  const [month, setMonth] = useState(currentMonth());
  const [type, setType] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryId, setCategoryId] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [toDelete, setToDelete] = useState<Transaction | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => setPage(1), [month, type, categoryId, debounced]);

  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const { remove } = useTxMutations();
  const params = useMemo(
    () => ({ month, type, categoryId: categoryId === 'all' ? undefined : categoryId, search: debounced, page, pageSize: PAGE_SIZE }),
    [month, type, categoryId, debounced, page],
  );
  const { data, isLoading, isError, refetch } = useTransactions(params);

  const catName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? '—';
  const catColor = (id: string | null) => categories.find((c) => c.id === id)?.color ?? '#94a3b8';
  const accName = (id: string) => accounts.find((a) => a.id === id)?.name ?? '—';

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  const openNew = () => { setEditing(null); setDialogOpen(true); };
  const openEdit = (t: Transaction) => { setEditing(t); setDialogOpen(true); };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Transações</h1>
          <p className="text-sm text-muted-foreground">Receitas e despesas do período.</p>
        </div>
        <Button onClick={openNew}><Plus className="size-4" /> Nova transação</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por descrição…" className="pl-8" />
        </div>
        <MonthSelect value={month} onChange={setMonth} />
        <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="income">Receitas</SelectItem>
            <SelectItem value="expense">Despesas</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas categorias</SelectItem>
            {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        {isError ? (
          <div className="p-5"><ErrorState onRetry={() => refetch()} /></div>
        ) : isLoading || !data ? (
          <div className="flex flex-col gap-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}
          </div>
        ) : data.items.length === 0 ? (
          <div className="p-5">
            <EmptyState icon={<Receipt className="size-8" />} title="Nenhuma transação" description="Ajuste os filtros ou registre uma nova transação." action={<Button size="sm" onClick={openNew}><Plus className="size-4" /> Nova transação</Button>} />
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <table className="hidden w-full text-sm sm:table">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Descrição</th>
                  <th className="px-3 py-3 font-medium">Categoria</th>
                  <th className="px-3 py-3 font-medium">Conta</th>
                  <th className="px-3 py-3 font-medium">Data</th>
                  <th className="px-3 py-3 text-right font-medium">Valor</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((t) => {
                  const income = t.kind === 'income' || t.kind === 'transfer_in';
                  return (
                    <tr key={t.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className={'grid size-8 place-items-center rounded-lg ' + (income ? 'bg-[var(--income)]/12 text-[var(--income)]' : 'bg-[var(--expense)]/12 text-[var(--expense)]')}>
                            {income ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
                          </span>
                          <span className="font-medium">{t.description}</span>
                          {t.recurring && <Badge className="text-[10px]">recorrente</Badge>}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span className="size-2 rounded-full" style={{ background: catColor(t.categoryId) }} />{catName(t.categoryId)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-muted-foreground">{accName(t.accountId)}</td>
                      <td className="px-3 py-3 text-muted-foreground">{formatDate(t.date)}</td>
                      <td className={'tabular px-3 py-3 text-right font-medium ' + (income ? 'text-[var(--income)]' : 'text-[var(--expense)]')}>
                        {income ? '+' : '−'} {brl(t.amount)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <RowMenu onEdit={() => openEdit(t)} onDelete={() => setToDelete(t)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mobile list */}
            <div className="flex flex-col sm:hidden">
              {data.items.map((t) => {
                const income = t.kind === 'income' || t.kind === 'transfer_in';
                return (
                  <div key={t.id} className="flex items-center gap-3 border-b border-border/60 p-4 last:border-0">
                    <span className={'grid size-9 place-items-center rounded-lg ' + (income ? 'bg-[var(--income)]/12 text-[var(--income)]' : 'bg-[var(--expense)]/12 text-[var(--expense)]')}>
                      {income ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{t.description}</p>
                      <p className="text-xs text-muted-foreground">{catName(t.categoryId)} · {formatDate(t.date)}</p>
                    </div>
                    <span className={'tabular text-sm font-medium ' + (income ? 'text-[var(--income)]' : 'text-[var(--expense)]')}>{income ? '+' : '−'} {brl(t.amount)}</span>
                    <RowMenu onEdit={() => openEdit(t)} onDelete={() => setToDelete(t)} />
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-border px-5 py-3 text-sm">
              <span className="text-muted-foreground">{data.total} transações</span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Anterior</Button>
                <span className="text-muted-foreground">{page} / {totalPages}</span>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Próxima</Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <TransactionDialog open={dialogOpen} onOpenChange={setDialogOpen} editing={editing} accounts={accounts} categories={categories} />

      <Dialog open={!!toDelete} onOpenChange={(v) => !v && setToDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir transação</DialogTitle>
            <DialogDescription>“{toDelete?.description}” será removida. Esta ação não pode ser desfeita.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setToDelete(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={async () => { if (toDelete) await remove.mutateAsync(toDelete.id); setToDelete(null); }}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RowMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={onEdit}><Pencil /> Editar</DropdownMenuItem>
        <DropdownMenuItem onClick={onDelete} className="text-[var(--expense)]"><Trash2 /> Excluir</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

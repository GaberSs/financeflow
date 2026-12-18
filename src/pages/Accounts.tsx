import { useState } from 'react';
import { ArrowLeftRight, CreditCard, Landmark, MoreHorizontal, Pencil, PiggyBank, Plus, Trash2, Wallet } from 'lucide-react';
import { brl, todayISO } from '@/lib/format';
import type { AccountType, AccountWithBalance } from '@/lib/api';
import { useAccountMutations, useAccounts } from '@/hooks/queries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton, ErrorState, EmptyState } from '@/components/ui/misc';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const TYPE_META: Record<AccountType, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  checking: { label: 'Conta corrente', icon: Landmark },
  savings: { label: 'Poupança', icon: PiggyBank },
  wallet: { label: 'Carteira', icon: Wallet },
  credit: { label: 'Cartão de crédito', icon: CreditCard },
};
const COLORS = ['#059669', '#6366f1', '#f59e0b', '#a855f7', '#06b6d4', '#ec4899'];

export function Accounts() {
  const { data: accounts, isLoading, isError, refetch } = useAccounts();
  const { create, update, remove, transfer } = useAccountMutations();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AccountWithBalance | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [toDelete, setToDelete] = useState<AccountWithBalance | null>(null);

  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('checking');
  const [initial, setInitial] = useState('0');
  const [color, setColor] = useState(COLORS[0]);

  const openNew = () => { setEditing(null); setName(''); setType('checking'); setInitial('0'); setColor(COLORS[0]); setFormOpen(true); };
  const openEdit = (a: AccountWithBalance) => { setEditing(a); setName(a.name); setType(a.type); setInitial(String(a.initialBalance)); setColor(a.color); setFormOpen(true); };
  const save = async () => {
    const dto = { name: name.trim(), type, initialBalance: Number(initial) || 0, color };
    if (!dto.name) return;
    if (editing) await update.mutateAsync({ id: editing.id, dto });
    else await create.mutateAsync(dto);
    setFormOpen(false);
  };

  // transfer state
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [amount, setAmount] = useState('');
  const openTransfer = () => { setFromId(accounts?.[0]?.id ?? ''); setToId(accounts?.[1]?.id ?? ''); setAmount(''); setTransferOpen(true); };
  const doTransfer = async () => {
    const value = Number(amount);
    if (!fromId || !toId || fromId === toId || !value) return;
    await transfer.mutateAsync({ fromId, toId, amount: value, date: todayISO() });
    setTransferOpen(false);
  };

  const total = (accounts ?? []).reduce((s, a) => s + a.balance, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Contas</h1>
          <p className="text-sm text-muted-foreground">Saldo total: <span className="tabular font-medium text-foreground">{brl(total)}</span></p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={openTransfer} disabled={(accounts?.length ?? 0) < 2}><ArrowLeftRight className="size-4" /> Transferir</Button>
          <Button onClick={openNew}><Plus className="size-4" /> Nova conta</Button>
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !accounts ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36" />)}</div>
      ) : accounts.length === 0 ? (
        <EmptyState icon={<Wallet className="size-8" />} title="Nenhuma conta" description="Cadastre contas bancárias e carteiras." action={<Button size="sm" onClick={openNew}><Plus className="size-4" /> Nova conta</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((a) => {
            const Icon = TYPE_META[a.type].icon;
            return (
              <Card key={a.id} className="relative overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1" style={{ background: a.color }} />
                <CardContent className="flex flex-col gap-4 p-5">
                  <div className="flex items-start justify-between">
                    <span className="grid size-10 place-items-center rounded-xl" style={{ background: a.color + '22', color: a.color }}><Icon className="size-5" /></span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => openEdit(a)}><Pencil /> Editar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setToDelete(a)} className="text-[var(--expense)]"><Trash2 /> Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div>
                    <p className="font-medium">{a.name}</p>
                    <p className="text-xs text-muted-foreground">{TYPE_META[a.type].label}</p>
                  </div>
                  <p className="tabular text-2xl font-semibold">{brl(a.balance)}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Account form */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar conta' : 'Nova conta'}</DialogTitle>
            <DialogDescription>Conta bancária, carteira ou cartão.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5"><Label>Nome</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Conta Corrente" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Tipo</Label>
                <Select value={type} onValueChange={(v) => setType(v as AccountType)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(TYPE_META).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5"><Label>Saldo inicial</Label><Input type="number" step="0.01" value={initial} onChange={(e) => setInitial(e.target.value)} /></div>
            </div>
            <div className="grid gap-1.5">
              <Label>Cor</Label>
              <div className="flex gap-2">
                {COLORS.map((c) => (
                  <button key={c} type="button" onClick={() => setColor(c)} className={'size-7 rounded-full ' + (color === c ? 'ring-2 ring-ring ring-offset-2 ring-offset-background' : '')} style={{ background: c }} />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancelar</Button>
            <Button onClick={save}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Transfer */}
      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transferir entre contas</DialogTitle>
            <DialogDescription>Movimente saldo de uma conta para outra.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>De</Label>
                <Select value={fromId} onValueChange={setFromId}>
                  <SelectTrigger><SelectValue placeholder="Conta" /></SelectTrigger>
                  <SelectContent>{(accounts ?? []).map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Para</Label>
                <Select value={toId} onValueChange={setToId}>
                  <SelectTrigger><SelectValue placeholder="Conta" /></SelectTrigger>
                  <SelectContent>{(accounts ?? []).filter((a) => a.id !== fromId).map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1.5"><Label>Valor</Label><Input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" /></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setTransferOpen(false)}>Cancelar</Button>
            <Button onClick={doTransfer} disabled={!fromId || !toId || fromId === toId || !Number(amount)}>Transferir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog open={!!toDelete} onOpenChange={(v) => !v && setToDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir conta</DialogTitle>
            <DialogDescription>“{toDelete?.name}” e suas transações serão removidas.</DialogDescription>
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

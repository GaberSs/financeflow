import { useState } from 'react';
import { MoreHorizontal, Pencil, Plus, Target, Trash2, TrendingUp } from 'lucide-react';
import { brl, formatLongDate } from '@/lib/format';
import type { Goal } from '@/lib/api';
import { useGoalMutations, useGoals } from '@/hooks/queries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const COLORS = ['#059669', '#6366f1', '#a855f7', '#f59e0b', '#06b6d4', '#ec4899'];

export function Goals() {
  const { data: goals, isLoading, isError, refetch } = useGoals();
  const { create, update, remove, contribute } = useGoalMutations();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [toDelete, setToDelete] = useState<Goal | null>(null);
  const [contribFor, setContribFor] = useState<Goal | null>(null);
  const [contribAmount, setContribAmount] = useState('');

  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('');
  const [deadline, setDeadline] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  const openNew = () => { setEditing(null); setName(''); setTarget(''); setSaved('0'); setDeadline(''); setColor(COLORS[0]); setFormOpen(true); };
  const openEdit = (g: Goal) => { setEditing(g); setName(g.name); setTarget(String(g.target)); setSaved(String(g.saved)); setDeadline(g.deadline); setColor(g.color); setFormOpen(true); };
  const save = async () => {
    const dto = { name: name.trim(), target: Number(target) || 0, saved: Number(saved) || 0, deadline: deadline || new Date().toISOString().slice(0, 10), color };
    if (!dto.name || !dto.target) return;
    if (editing) await update.mutateAsync({ id: editing.id, dto });
    else await create.mutateAsync(dto);
    setFormOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Metas financeiras</h1>
          <p className="text-sm text-muted-foreground">Acompanhe o progresso dos seus objetivos.</p>
        </div>
        <Button onClick={openNew}><Plus className="size-4" /> Nova meta</Button>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading || !goals ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44" />)}</div>
      ) : goals.length === 0 ? (
        <EmptyState icon={<Target className="size-8" />} title="Nenhuma meta" description="Crie metas de economia e acompanhe o percentual alcançado." action={<Button size="sm" onClick={openNew}><Plus className="size-4" /> Nova meta</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => {
            const p = g.target ? (g.saved / g.target) * 100 : 0;
            const done = p >= 100;
            return (
              <Card key={g.id}>
                <CardContent className="flex flex-col gap-4 p-5">
                  <div className="flex items-start justify-between">
                    <span className="grid size-10 place-items-center rounded-xl" style={{ background: g.color + '22', color: g.color }}><Target className="size-5" /></span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => openEdit(g)}><Pencil /> Editar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setToDelete(g)} className="text-[var(--expense)]"><Trash2 /> Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div>
                    <p className="font-medium">{g.name}</p>
                    <p className="text-xs text-muted-foreground">Prazo: {formatLongDate(g.deadline)}</p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between">
                      <span className="tabular text-lg font-semibold" style={{ color: g.color }}>{brl(g.saved)}</span>
                      <span className="text-xs text-muted-foreground">de {brl(g.target)}</span>
                    </div>
                    <Progress value={p} color={g.color} />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{p.toFixed(0)}% alcançado</span>
                      {done && <span className="font-medium text-[var(--income)]">Concluída ✓</span>}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" disabled={done} onClick={() => { setContribFor(g); setContribAmount(''); }}>
                    <TrendingUp className="size-4" /> Aportar
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Goal form */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar meta' : 'Nova meta'}</DialogTitle>
            <DialogDescription>Defina um objetivo e o prazo.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-1.5"><Label>Nome</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Reserva de emergência" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><Label>Valor alvo</Label><Input type="number" step="0.01" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="0,00" /></div>
              <div className="grid gap-1.5"><Label>Já guardado</Label><Input type="number" step="0.01" value={saved} onChange={(e) => setSaved(e.target.value)} placeholder="0,00" /></div>
            </div>
            <div className="grid gap-1.5"><Label>Prazo</Label><Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div>
            <div className="grid gap-1.5">
              <Label>Cor</Label>
              <div className="flex gap-2">
                {COLORS.map((c) => <button key={c} type="button" onClick={() => setColor(c)} className={'size-7 rounded-full ' + (color === c ? 'ring-2 ring-ring ring-offset-2 ring-offset-background' : '')} style={{ background: c }} />)}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancelar</Button>
            <Button onClick={save}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contribute */}
      <Dialog open={!!contribFor} onOpenChange={(v) => !v && setContribFor(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Aportar em “{contribFor?.name}”</DialogTitle>
            <DialogDescription>Adicione um valor ao progresso desta meta.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5"><Label>Valor</Label><Input type="number" step="0.01" value={contribAmount} onChange={(e) => setContribAmount(e.target.value)} placeholder="0,00" autoFocus /></div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setContribFor(null)}>Cancelar</Button>
            <Button onClick={async () => { if (contribFor && Number(contribAmount)) await contribute.mutateAsync({ id: contribFor.id, amount: Number(contribAmount) }); setContribFor(null); }} disabled={!Number(contribAmount)}>Aportar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog open={!!toDelete} onOpenChange={(v) => !v && setToDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir meta</DialogTitle>
            <DialogDescription>“{toDelete?.name}” será removida.</DialogDescription>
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

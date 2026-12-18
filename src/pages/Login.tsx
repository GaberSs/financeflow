import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PiggyBank, Wallet, Target, ArrowUpRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useApp } from '@/store';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';

export function Login() {
  const setSession = useApp((s) => s.setSession);
  const navigate = useNavigate();
  const [email, setEmail] = useState('gabriel@financeflow.app');
  const [password, setPassword] = useState('demo1234');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const session = await api.login(email);
    setSession(session);
    navigate('/');
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand side */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        {/* layered background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-900" />
        <div className="absolute -left-20 -top-24 size-80 rounded-full bg-emerald-300/25 blur-3xl" />
        <div className="absolute -bottom-28 -right-10 size-96 rounded-full bg-teal-400/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,.7) 1px, transparent 0)',
            backgroundSize: '24px 24px',
            maskImage: 'linear-gradient(to bottom, black, transparent 88%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 88%)',
          }}
        />

        {/* brand */}
        <div className="relative flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/20 backdrop-blur"><PiggyBank className="size-5" /></span>
          <span className="text-lg font-semibold tracking-tight">FinanceFlow</span>
        </div>

        {/* headline + product preview */}
        <div className="relative space-y-9">
          <div className="space-y-4">
            <h1 className="text-[2.6rem] font-semibold leading-[1.05] tracking-tight">
              Suas finanças,<br />com <span className="text-emerald-200">clareza</span>.
            </h1>
            <p className="max-w-xs text-sm leading-relaxed text-white/65">
              Receitas, despesas, contas e metas num só lugar — com gráficos e relatórios que mostram para onde vai cada real.
            </p>
          </div>

          {/* floating glass cards */}
          <div className="relative h-44 max-w-md">
            <div className="absolute right-2 top-0 w-52 rotate-[4deg] rounded-2xl border border-white/15 bg-white/10 p-4 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <p className="text-xs text-white/60">Meta · Reserva</p>
                <Target className="size-4 text-white/50" />
              </div>
              <p className="mt-1 text-xl font-semibold tabular">R$ 12k <span className="text-sm font-normal text-white/50">/ 20k</span></p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20"><div className="h-full w-3/5 rounded-full bg-emerald-300" /></div>
              <p className="mt-2 text-[11px] text-white/60">60% concluído</p>
            </div>
            <div className="absolute left-0 top-7 w-64 -rotate-[3deg] rounded-2xl border border-white/15 bg-white/15 p-4 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium">Conta corrente</span>
                <Wallet className="size-4 text-white/60" />
              </div>
              <p className="mt-3 text-xs text-white/60">Saldo disponível</p>
              <p className="mt-0.5 text-2xl font-semibold tabular">R$ 48.250</p>
              <div className="mt-3 flex items-end gap-1.5">
                {[16, 24, 19, 30, 26, 36].map((h, i) => (
                  <span key={i} className="w-2.5 rounded-sm bg-white/70" style={{ height: h }} />
                ))}
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-200">
                <ArrowUpRight className="size-3.5" /> +12,4% este mês
              </div>
            </div>
          </div>
        </div>

        {/* footer */}
        <p className="relative text-xs text-white/50">Demo com dados locais no navegador.</p>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-6 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
              <PiggyBank className="size-5" />
            </span>
          </div>
          <h2 className="text-xl font-semibold">Entrar</h2>
          <p className="mb-6 text-sm text-muted-foreground">Acesse sua conta FinanceFlow.</p>

          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pw">Senha</Label>
              <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" size="lg" disabled={loading}>
              {loading ? 'Entrando…' : 'Entrar'}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Credenciais já preenchidas — é só entrar para explorar o demo.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

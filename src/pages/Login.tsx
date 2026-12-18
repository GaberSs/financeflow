import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PiggyBank, TrendingUp } from 'lucide-react';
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
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary/10 p-10 lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <PiggyBank className="size-5" />
          </span>
          <span className="font-semibold">FinanceFlow</span>
        </div>
        <div className="max-w-sm">
          <h1 className="text-3xl font-semibold leading-tight">Suas finanças, com clareza de produto.</h1>
          <p className="mt-3 text-muted-foreground">
            Acompanhe receitas, despesas, contas e metas num só lugar — com gráficos, relatórios e dados isolados por usuário.
          </p>
          <div className="mt-6 flex items-center gap-2 text-sm text-primary">
            <TrendingUp className="size-4" /> Dashboard · Transações · Contas · Metas
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Demo com dados locais no navegador.</p>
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

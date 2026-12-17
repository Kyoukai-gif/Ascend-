import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/auth';
import { useToastStore } from '../store/toast';
import { cn } from '../lib/cn';

type Mode = 'login' | 'register';

/** Connexion, inscription et accès au compte de démonstration. */
export function LoginPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'form' | 'demo' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const loginDemo = useAuthStore((s) => s.loginDemo);
  const push = useToastStore((s) => s.push);
  const navigate = useNavigate();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy('form');
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setBusy(null);
    }
  }

  async function demo() {
    setError(null);
    setBusy('demo');
    try {
      await loginDemo();
      push('Compte de démonstration chargé — les données sont fictives', 'info');
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <div className="w-full max-w-sm space-y-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-card bg-primary shadow-glow">
            <GraduationCap size={26} className="text-white" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">ASCEND</h1>
            <p className="text-sm text-text-secondary">Apprendre autrement, progresser chaque jour.</p>
          </div>
        </div>

        <Card className="p-6">
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-btn bg-bg-secondary p-1">
            {(['login', 'register'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError(null); }}
                className={cn(
                  'rounded-[9px] py-2 text-sm font-semibold transition-colors',
                  mode === m ? 'bg-surface text-text-primary shadow-card' : 'text-text-secondary hover:text-text-primary',
                )}
              >
                {m === 'login' ? 'Se connecter' : 'Créer un compte'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-3">
            {mode === 'register' && (
              <Field label="Prénom" value={name} onChange={setName} placeholder="Léa" autoComplete="given-name" required />
            )}
            <Field label="Adresse e-mail" value={email} onChange={setEmail} type="email" placeholder="lea@exemple.fr" autoComplete="email" required />
            <Field
              label="Mot de passe"
              value={password}
              onChange={setPassword}
              type="password"
              placeholder={mode === 'register' ? '8 caractères minimum' : 'Votre mot de passe'}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              required
            />

            {error && (
              <p className="rounded-btn border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={busy !== null}>
              {busy === 'form' ? <Loader2 size={16} className="animate-spin" /> : null}
              {mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </Button>
          </form>
        </Card>

        <Card className="p-4 text-center">
          <p className="text-xs text-text-secondary">
            Envie de voir la plateforme sans créer de compte&nbsp;?
          </p>
          <Button variant="secondary" className="mt-2 w-full" onClick={demo} disabled={busy !== null}>
            {busy === 'demo' ? <Loader2 size={14} className="animate-spin" /> : null}
            Essayer le compte de démonstration
          </Button>
          <p className="mt-2 text-[11px] text-text-secondary">
            Données fictives clairement identifiées, réinitialisables à tout moment.
          </p>
        </Card>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}

function Field({ label, value, onChange, type = 'text', placeholder, autoComplete, required }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-secondary">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="h-11 w-full rounded-btn border border-border bg-bg-secondary px-3.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
    </label>
  );
}

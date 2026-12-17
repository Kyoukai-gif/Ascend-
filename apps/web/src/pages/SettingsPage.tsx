import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Loader2 } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuthStore } from '../store/auth';
import { useUiStore } from '../store/ui';
import { useToastStore } from '../store/toast';

const GOALS = [20, 50, 100, 200];

/**
 * Paramètres (Phase 2) : objectif quotidien, rappels hebdo, thème,
 * déconnexion. Les préférences sont persistées côté serveur.
 */
export function SettingsPage() {
  const user = useAuthStore((s) => s.user)!;
  const updateSettings = useAuthStore((s) => s.updateSettings);
  const logout = useAuthStore((s) => s.logout);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const push = useToastStore((s) => s.push);
  const navigate = useNavigate();
  const [goal, setGoal] = useState(user.settings.dailyXpGoal);
  const [reminder, setReminder] = useState(user.settings.weeklyReminder);
  const [busy, setBusy] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    void setTheme(user.settings.theme === 'light' ? 'light' : 'dark');
  }, [user.settings.theme, setTheme]);

  async function persist(patch: Parameters<typeof updateSettings>[0]) {
    setBusy(true);
    try {
      await updateSettings(patch);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1500);
    } catch (err) {
      push(err instanceof Error ? err.message : 'Échec de la sauvegarde', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      push('Déconnexion impossible pour le moment', 'error');
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Paramètres</h1>
        <p className="mt-1 text-sm text-text-secondary">Tes préférences sont enregistrées automatiquement.</p>
      </div>

      <Card className="p-6">
        <h2 className="text-base font-bold text-text-primary">Objectif quotidien</h2>
        <p className="mb-4 text-sm text-text-secondary">XP visés chaque jour pour valider ta série.</p>
        <div className="grid grid-cols-4 gap-2">
          {GOALS.map((g) => (
            <button
              key={g}
              type="button"
              disabled={busy}
              onClick={() => { setGoal(g); void persist({ dailyXpGoal: g }); }}
              className={
                goal === g
                  ? 'rounded-btn border border-primary bg-primary/15 py-3 text-sm font-bold text-primary'
                  : 'rounded-btn border border-border bg-bg-secondary py-3 text-sm font-semibold text-text-secondary hover:text-text-primary'
              }
            >
              {g} XP
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-base font-bold text-text-primary">Apparence</h2>
        <p className="mb-4 text-sm text-text-secondary">Thème de l'interface, appliqué immédiatement.</p>
        <div className="grid grid-cols-2 gap-2">
          {(['dark', 'light'] as const).map((t) => (
            <button
              key={t}
              type="button"
              disabled={busy}
              onClick={() => { setTheme(t); void persist({ theme: t }); }}
              className={
                theme === t
                  ? 'rounded-btn border border-primary bg-primary/15 py-3 text-sm font-bold text-primary'
                  : 'rounded-btn border border-border bg-bg-secondary py-3 text-sm font-semibold text-text-secondary hover:text-text-primary'
              }
            >
              {t === 'dark' ? 'Sombre' : 'Clair'}
            </button>
          ))}
        </div>
      </Card>

      <Card className="flex items-center justify-between gap-4 p-6">
        <div>
          <h2 className="text-base font-bold text-text-primary">Rappel hebdomadaire</h2>
          <p className="text-sm text-text-secondary">Un récapitulatif de ta progression chaque lundi.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={reminder}
          disabled={busy}
          onClick={() => { setReminder(!reminder); void persist({ weeklyReminder: !reminder }); }}
          className={
            reminder
              ? 'relative h-7 w-12 shrink-0 rounded-full bg-primary transition-colors'
              : 'relative h-7 w-12 shrink-0 rounded-full bg-bg-secondary border border-border transition-colors'
          }
        >
          <span
            className={
              reminder
                ? 'absolute top-1 right-1 h-5 w-5 rounded-full bg-white transition-all'
                : 'absolute top-1 left-1 h-5 w-5 rounded-full bg-text-secondary transition-all'
            }
          />
        </button>
      </Card>

      <Card className="p-6">
        <h2 className="text-base font-bold text-text-primary">Session</h2>
        <p className="mb-4 text-sm text-text-secondary">
          {user.isDemo
            ? 'Tu utilises le compte de démonstration : ses données sont fictives.'
            : `Connecté avec ${user.email}.`}
        </p>
        <Button variant="secondary" onClick={signOut} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />}
          Se déconnecter
        </Button>
      </Card>

      {savedFlash && (
        <p className="text-center text-sm font-semibold text-success">Préférences enregistrées ✓</p>
      )}
    </div>
  );
}

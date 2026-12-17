import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, BookOpen, Target, TrendingUp } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuthStore } from '../store/auth';
import { useToastStore } from '../store/toast';

const LEVELS = ['Débutant', 'Explorateur', 'Apprenti', 'Érudit', 'Expert', 'Maître', 'Grand Maître', 'Légende'];

/**
 * Profil utilisateur (Phase 2) : identité, niveau et réglages de base.
 * Les statistiques (XP, badges, matières) s'activeront dans les phases 5 à 7.
 */
export function ProfilePage() {
  const user = useAuthStore((s) => s.user)!;
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const push = useToastStore((s) => s.push);
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (name.trim() === user.name) return;
    setBusy(true);
    try {
      await updateProfile(name.trim());
      push('Profil mis à jour', 'success');
    } catch (err) {
      push(err instanceof Error ? err.message : 'Échec de la mise à jour', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="flex items-center gap-4 p-6">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/20 text-2xl font-extrabold text-primary">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold text-text-primary">{user.name}</h1>
          <p className="truncate text-sm text-text-secondary">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone="primary">Niveau 1 · {LEVELS[0]}</Badge>
            {user.isDemo && <Badge tone="reward">Compte de démonstration</Badge>}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-1 text-base font-bold text-text-primary">Identité</h2>
        <p className="mb-4 text-sm text-text-secondary">Modifie ton prénom, utilisé partout dans l'application.</p>
        <form onSubmit={save} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-secondary">Prénom</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              required
              className="h-11 w-full rounded-btn border border-border bg-bg-secondary px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
          <Button type="submit" disabled={busy || name.trim() === user.name || name.trim() === ''}>
            Enregistrer
          </Button>
        </form>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Target, label: 'XP total', value: '0', note: 'Phase 5' },
          { icon: BookOpen, label: 'Leçons terminées', value: '0', note: 'Phase 4' },
          { icon: TrendingUp, label: 'Taux de réussite', value: '—', note: 'Phase 7' },
        ].map(({ icon: Icon, label, value, note }) => (
          <Card key={label} className="flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-primary/15 text-primary">
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs text-text-secondary">{label}</p>
              <p className="text-lg font-bold tabular-nums text-text-primary">
                {value} <span className="text-xs font-medium text-text-secondary">· {note}</span>
              </p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="flex items-center gap-3 p-4">
        <BadgeCheck size={18} className="shrink-0 text-success" />
        <p className="text-sm text-text-secondary">
          Tes données sont stockées dans ta base locale et ne sont jamais partagées. Export et suppression complets arriveront avec les prochaines phases.
        </p>
      </Card>

      <Button variant="secondary" onClick={() => navigate('/parametres')} className="w-full sm:w-auto">
        Ouvrir les paramètres
      </Button>
    </div>
  );
}

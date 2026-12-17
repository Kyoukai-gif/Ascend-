import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Flame, Zap, TrendingUp, Trophy } from 'lucide-react';
import { useAuthStore } from '../store/auth';

/**
 * Accueil (Phase 2) — salue l'utilisateur connecté.
 * Les données chiffrées passeront sur les données réelles de l'utilisateur
 * en Phase 3 (dashboard connecté à l'API) : aucun chiffre n'est inventé.
 */
export function DashboardPage() {
  const user = useAuthStore((s) => s.user)!;
  const stats = [
    { label: 'XP total', value: '—', icon: Zap },
    { label: 'Série', value: '—', icon: Flame },
    { label: 'Leçons', value: '—', icon: Trophy },
    { label: 'Réussite', value: '—', icon: TrendingUp },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">
            Bonjour {user.name}
          </h1>
          {user.isDemo && <Badge tone="reward">Données de démonstration</Badge>}
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Objectif du jour : {user.settings.dailyXpGoal} XP — chaque action validée compte.
        </p>
      </div>

      <Card accent className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="primary">En construction</Badge>
            <h2 className="mt-3 text-lg font-bold text-text-primary">Ton prochain objectif</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Crée ton premier cours en Phase 3 pour alimenter ce module.
            </p>
          </div>
          <Button size="lg" disabled title="Disponible en Phase 3">
            Continuer (Phase 3)
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-primary/15 text-primary">
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs text-text-secondary">{label}</p>
              <p className="text-lg font-bold tabular-nums text-text-primary">{value}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

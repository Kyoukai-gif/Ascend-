import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Flame, Zap, TrendingUp, Trophy } from 'lucide-react';

/**
 * Accueil — squelette de démonstration du design system (Phase 1).
 * Les données chiffrées ci-dessous sont des données de DÉMONSTRATION
 * statiques : elles seront remplacées par les données réelles de
 * l'utilisateur en Phase 3 (dashboard connecté à l'API).
 */
export function DashboardPage() {
  const stats = [
    { label: 'XP total', value: '—', icon: Zap },
    { label: 'Série', value: '—', icon: Flame },
    { label: 'Leçons', value: '—', icon: Trophy },
    { label: 'Réussite', value: '—', icon: TrendingUp },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">
          Bienvenue sur ASCEND
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Squelette de l'application — chaque module ci-dessous sera activé phase par phase.
        </p>
      </div>

      <Card accent className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge tone="primary">Données de démonstration</Badge>
            <h2 className="mt-3 text-lg font-bold text-text-primary">Ton prochain objectif</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Aucune donnée réelle : crée ton premier cours en Phase 3 pour alimenter ce module.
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

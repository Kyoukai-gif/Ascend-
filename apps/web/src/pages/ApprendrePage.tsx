import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Compass, Plus, Repeat } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { api } from '../lib/api';
import type { DashboardData } from '../lib/types';

/**
 * Apprendre (Phase 4) : point d'entrée pédagogique — reprendre un parcours
 * réel ou lancer un entraînement. Les révisions espacées arrivent en Phase 8.
 */
export function ApprendrePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api<DashboardData>('/dashboard')
      .then(setData)
      .catch(() => setData({ inProgress: [], totals: { courses: 0, chapters: 0, completedChapters: 0 } }));
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Apprendre</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Reprends là où tu t'es arrêté, ou choisis un chapitre à maîtriser.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-card bg-primary/15 text-primary">
            <Compass size={18} />
          </span>
          <h2 className="mt-3 font-bold text-text-primary">Parcours en cours</h2>
          {data === null ? (
            <Skeleton className="mt-3 h-16 w-full" />
          ) : data.inProgress.length === 0 ? (
            <p className="mt-1 text-sm text-text-secondary">Aucun cours en cours. Crée un cours pour démarrer un parcours.</p>
          ) : (
            <div className="mt-2 space-y-2">
              {data.inProgress.map((c) => (
                <Link key={c.id} to={`/cours/${c.id}`} className="block rounded-btn border border-border bg-bg-secondary p-3 transition-colors hover:border-primary/40">
                  <p className="truncate text-sm font-bold text-text-primary">{c.title}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-blue" style={{ width: `${c.progress}%` }} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-card bg-primary/15 text-primary">
            <Repeat size={18} />
          </span>
          <h2 className="mt-3 font-bold text-text-primary">S'entraîner maintenant</h2>
          <p className="mt-1 text-sm text-text-secondary">
            QCM, vrai/faux et textes à trous générés depuis tes cours, avec correction expliquée.
          </p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => navigate('/exercices')}>
            Ouvrir les exercices
          </Button>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-text-secondary">
            <BookOpen size={12} /> Révisions espacées intelligentes : Phase 8
          </p>
        </Card>
      </div>

      {data && data.totals.courses === 0 && (
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <Plus size={24} className="text-primary" />
          <p className="text-sm text-text-secondary">Ton premier parcours commence par un cours : colle ton texte, ASCEND fait le reste.</p>
          <Button onClick={() => navigate('/cours/nouveau')}>Créer un cours</Button>
        </Card>
      )}

      {data && data.totals.chapters > 0 && (
        <Card className="flex items-center justify-between gap-3 p-5">
          <div>
            <p className="font-bold text-text-primary">Progression globale</p>
            <p className="text-sm text-text-secondary">
              {data.totals.completedChapters}/{data.totals.chapters} chapitres terminés sur {data.totals.courses} cours
            </p>
          </div>
          <Badge tone="primary">{Math.round((data.totals.completedChapters / data.totals.chapters) * 100)} %</Badge>
        </Card>
      )}
    </div>
  );
}

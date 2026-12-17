import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Plus, Target, Trophy, Zap } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { api } from '../lib/api';
import type { DashboardData } from '../lib/types';
import { useAuthStore } from '../store/auth';

/**
 * Accueil (Phase 3) — connecté aux données réelles : cours en cours,
 * progression, objectif quotidien. Les indicateurs non encore alimentés
 * (XP → Phase 5, réussite → Phase 7) affichent un tiret, jamais un chiffre inventé.
 */
export function DashboardPage() {
  const user = useAuthStore((s) => s.user)!;
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api<DashboardData>('/dashboard')
      .then(setData)
      .catch(() => setData({ inProgress: [], totals: { courses: 0, chapters: 0, completedChapters: 0 } }));
  }, []);

  const stats = [
    { label: 'Cours', value: data ? String(data.totals.courses) : '…', icon: BookIcon },
    { label: 'Chapitres terminés', value: data ? `${data.totals.completedChapters}/${data.totals.chapters}` : '…', icon: Trophy },
    { label: 'XP total', value: '—', note: 'Phase 5', icon: Zap },
    { label: 'Série', value: '—', note: 'Phase 5', icon: Flame },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Bonjour {user.name}</h1>
          {user.isDemo && <Badge tone="reward">Données de démonstration</Badge>}
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Objectif du jour : {user.settings.dailyXpGoal} XP — les XP s'activeront en Phase 5.
        </p>
      </div>

      <Card accent className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-card bg-primary/15 text-primary">
              <Target size={22} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-text-primary">
                {data === null ? 'Chargement…' : data.inProgress.length > 0 ? 'Reprendre ton apprentissage' : 'Crée ton premier cours'}
              </h2>
              <p className="mt-0.5 text-sm text-text-secondary">
                {data === null
                  ? 'Synchronisation de ta progression…'
                  : data.inProgress.length > 0
                    ? `${data.inProgress.length} cours en cours · ${data.totals.completedChapters}/${data.totals.chapters} chapitres terminés`
                    : 'Colle le texte de ton cours : ASCEND le structure automatiquement.'}
              </p>
            </div>
          </div>
          <Link
            to={data && data.inProgress.length > 0 ? `/cours/${data.inProgress[0].id}` : '/cours/nouveau'}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-btn bg-primary px-5 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-primary/90"
          >
            {data && data.inProgress.length > 0 ? 'Continuer' : <><Plus size={16} /> Nouveau cours</>}
          </Link>
        </div>
      </Card>

      {data && data.inProgress.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {data.inProgress.map((c) => (
            <Link key={c.id} to={`/cours/${c.id}`}>
              <Card className="h-full p-5 transition-colors hover:border-primary/40">
                <Badge tone="cyan">{c.subject}</Badge>
                <h3 className="mt-2.5 truncate font-bold text-text-primary">{c.title}</h3>
                <p className="mt-0.5 truncate text-xs text-text-secondary">Prochain : {c.nextChapter ?? '—'}</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-bg-secondary">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-blue" style={{ width: `${c.progress}%` }} />
                </div>
                <p className="mt-1.5 text-right text-xs font-bold tabular-nums text-text-secondary">{c.progress} %</p>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, note, icon: Icon }) => (
          <Card key={label} className="flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-primary/15 text-primary">
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs text-text-secondary">{label}</p>
              <p className="text-lg font-bold tabular-nums text-text-primary">
                {value}
                {note && <span className="ml-1 text-xs font-medium text-text-secondary">· {note}</span>}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-bold text-text-primary">Enrichir ton cours</h2>
          <p className="text-sm text-text-secondary">Exercices interactifs et objectifs d'apprentissage arrivent en Phase 4.</p>
        </div>
        <Badge tone="primary">Phase 4</Badge>
      </Card>
    </div>
  );
}

function BookIcon(props: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={props.size} height={props.size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}>
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}

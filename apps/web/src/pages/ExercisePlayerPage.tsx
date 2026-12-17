import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2, RotateCcw, XCircle, Zap } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { api } from '../lib/api';
import { useToastStore } from '../store/toast';
import { cn } from '../lib/cn';

interface Exercise {
  id: string;
  type: string;
  prompt: string;
  options: string[];
  difficulty: number;
  skill: string;
  lastResult: boolean | null;
}

interface ChapterExercises {
  course: { id: string; title: string };
  chapter: { id: string; title: string };
  exercises: Exercise[];
  total: number;
}

interface AttemptResult {
  correct: boolean;
  explanation: string;
  skill: string;
  expected?: string;
}

const TYPE_LABELS: Record<string, string> = {
  qcm: 'QCM',
  vrai_faux: 'Vrai ou faux',
  gap: 'Texte à trous',
};

/**
 * Entraînement d'un chapitre (Phase 4) : une question à la fois, correction
 * immédiate expliquée, notions ratées ajoutées aux points à retravailler
 * (enregistrées côté serveur).
 */
export function ExercisePlayerPage() {
  const { id, chapterId } = useParams<{ id: string; chapterId: string }>();
  const [data, setData] = useState<ChapterExercises | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [wrongSkills, setWrongSkills] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const navigate = useNavigate();
  const push = useToastStore((s) => s.push);

  async function load() {
    try {
      const data = await api<ChapterExercises>(`/chapters/${chapterId}/exercises`);
      setData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chargement impossible');
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="p-10 text-center">
          <h1 className="text-lg font-bold text-text-primary">Entraînement indisponible</h1>
          <p className="mt-2 text-sm text-text-secondary">{error}</p>
          <Button variant="secondary" className="mt-4" onClick={() => navigate(`/cours/${id}`)}>Retour au cours</Button>
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  const exercise = data!.exercises[index];

  function reset() {
    setIndex(0);
    setSelected(null);
    setTyped('');
    setResult(null);
    setScore({ correct: 0, total: 0 });
    setWrongSkills([]);
    setFinished(false);
  }

  async function submit() {
    if (checking || result) return;
    const answer = exercise.type === 'gap' ? typed.trim() : selected;
    if (!answer) return;
    setChecking(true);
    try {
      const attempt = await api<AttemptResult>(`/exercises/${exercise.id}/attempt`, {
        method: 'POST',
        body: JSON.stringify({ answer }),
      });
      setResult(attempt);
      setScore((s) => ({ correct: s.correct + (attempt.correct ? 1 : 0), total: s.total + 1 }));
      if (!attempt.correct && attempt.skill) {
        setWrongSkills((skills) => (skills.includes(attempt.skill) ? skills : [...skills, attempt.skill]));
      }
    } catch (err) {
      push(err instanceof Error ? err.message : 'Correction impossible', 'error');
    } finally {
      setChecking(false);
    }
  }

  function next() {
    if (index + 1 >= data!.exercises.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setTyped('');
    setResult(null);
  }

  if (finished) {
    const pct = score.total ? Math.round((score.correct / score.total) * 100) : 0;
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Card accent className="p-8 text-center">
          <p className="text-5xl font-extrabold tabular-nums text-text-primary">{pct} %</p>
          <p className="mt-1 text-sm text-text-secondary">
            {score.correct}/{score.total} réponses correctes — {data.chapter.title}
          </p>
          <div className="mx-auto mt-4 h-2 max-w-xs overflow-hidden rounded-full bg-bg-secondary">
            <div
              className={cn('h-full rounded-full transition-all duration-700', pct >= 70 ? 'bg-success' : 'bg-gradient-to-r from-primary to-blue')}
              style={{ width: `${pct}%` }}
            />
          </div>
        </Card>

        {wrongSkills.length > 0 ? (
          <Card className="p-5">
            <h2 className="mb-2 text-sm font-bold text-text-primary">Points ajoutés à retravailler</h2>
            <div className="flex flex-wrap gap-2">
              {wrongSkills.map((s) => (
                <Badge key={s} tone="reward">{s}</Badge>
              ))}
            </div>
            <p className="mt-3 text-xs text-text-secondary">
              Retrouve-les dans « Exercices → À retravailler » : elles reviendront jusqu'à être maîtrisées.
            </p>
          </Card>
        ) : (
          <Card className="flex items-center gap-3 p-5">
            <CheckCircle2 size={18} className="shrink-0 text-success" />
            <p className="text-sm text-text-secondary">Aucune erreur : rien à retravailler sur ce chapitre, bravo !</p>
          </Card>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="secondary" className="h-11 flex-1" onClick={reset}>
            <RotateCcw size={15} /> Recommencer
          </Button>
          <Button className="h-11 flex-1" onClick={() => navigate(`/cours/${data.course.id}`)}>
            Retour au parcours
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(`/cours/${id}`)}
          className="flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft size={16} /> {data.chapter.title}
        </button>
        <span className="text-xs font-bold tabular-nums text-text-secondary">
          {index + 1} / {data.exercises.length}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-bg-secondary">
        <div className="h-full rounded-full bg-gradient-to-r from-primary to-blue transition-all duration-300" style={{ width: `${((index + (result ? 1 : 0)) / data.exercises.length) * 100}%` }} />
      </div>

      <Card className="p-6">
        <div className="mb-3 flex items-center gap-2">
          <Badge tone="cyan">{TYPE_LABELS[exercise.type] ?? exercise.type}</Badge>
          {exercise.skill && <Badge tone="neutral">{exercise.skill}</Badge>}
        </div>
        <p className="text-base font-semibold leading-relaxed text-text-primary">{exercise.prompt}</p>
      </Card>

      {exercise.type === 'gap' ? (
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (result ? next() : submit())}
          disabled={Boolean(result)}
          placeholder="Tape le mot manquant…"
          className="h-12 w-full rounded-btn border border-border bg-surface px-4 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      ) : (
        <div className="space-y-2">
          {exercise.options.map((option, i) => {
            const isSelected = selected === String(i);
            const state = result
              ? isSelected
                ? result.correct
                  ? 'good'
                  : 'bad'
                : 'idle'
              : isSelected
                ? 'selected'
                : 'idle';
            return (
              <button
                key={i}
                type="button"
                disabled={Boolean(result)}
                onClick={() => setSelected(String(i))}
                className={cn(
                  'flex w-full items-center gap-3 rounded-btn border px-4 py-3 text-left text-sm font-medium transition-all',
                  state === 'good' && 'border-success/50 bg-success/10 text-text-primary',
                  state === 'bad' && 'border-red-500/50 bg-red-500/10 text-text-primary',
                  state === 'selected' && 'border-primary bg-primary/10 text-text-primary',
                  state === 'idle' && 'border-border bg-surface text-text-primary hover:border-primary/40',
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold',
                    isSelected ? 'border-primary bg-primary text-white' : 'border-border text-text-secondary',
                  )}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                {option}
              </button>
            );
          })}
        </div>
      )}

      {result && (
        <Card className={cn('border p-4', result.correct ? 'border-success/40 bg-success/5' : 'border-red-500/40 bg-red-500/5')}>
          <div className="flex items-start gap-2.5">
            {result.correct ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" />
            ) : (
              <XCircle size={18} className="mt-0.5 shrink-0 text-red-400" />
            )}
            <div className="min-w-0">
              <p className={cn('text-sm font-bold', result.correct ? 'text-success' : 'text-red-400')}>
                {result.correct ? 'Correct !' : 'Pas tout à fait'}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">{result.explanation}</p>
              {!result.correct && result.expected && exercise.type === 'gap' && (
                <p className="mt-1 text-xs text-text-secondary">Réponse attendue : « {result.expected} »</p>
              )}
            </div>
          </div>
        </Card>
      )}

      <div className="flex gap-2">
        {!result ? (
          <Button size="lg" className="flex-1" onClick={submit} disabled={checking || (!selected && !typed.trim())}>
            {checking ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />} Vérifier ma réponse
          </Button>
        ) : (
          <Button size="lg" className="flex-1" onClick={next}>
            {index + 1 >= data.exercises.length ? 'Voir mon bilan' : 'Question suivante →'}
          </Button>
        )}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, CheckCircle2, Eye, Loader2, RotateCcw, XCircle, Zap } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { api } from '../lib/api';
import { useToastStore } from '../store/toast';
import { cn } from '../lib/cn';

type ExType = 'flashcard' | 'qcm' | 'vrai_faux' | 'gap' | 'short' | 'association' | 'ordre';

interface Exercise {
  id: string;
  type: ExType;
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

const TYPE_LABELS: Record<ExType, string> = {
  flashcard: 'Flashcards — rappel actif',
  qcm: 'QCM',
  vrai_faux: 'Vrai ou faux',
  gap: 'Texte à trous',
  short: 'Réponse courte',
  association: 'Association de notions',
  ordre: 'Remise en ordre',
};

const TYPE_STEP: Record<ExType, number> = {
  flashcard: 1, qcm: 2, vrai_faux: 3, gap: 4, short: 5, association: 6, ordre: 7,
};

const STEP_LABELS = ['Retenir', 'Comprendre', 'Vérifier', 'Appliquer', 'Rappeler', 'Relier', 'Ordonner'];

/**
 * Parcours d'apprentissage d'un chapitre (Phase 4 étendue) : 7 formats
 * d'activités enchaînés, correction serveur, notions ratées enregistrées.
 */
export function ExercisePlayerPage() {
  const { id, chapterId } = useParams<{ id: string; chapterId: string }>();
  const [data, setData] = useState<ChapterExercises | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [wrongSkills, setWrongSkills] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const navigate = useNavigate();
  const push = useToastStore((s) => s.push);

  // État local des formats complexes
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [activeTerm, setActiveTerm] = useState<string | null>(null);
  const [orderItems, setOrderItems] = useState<string[]>([]);

  const exercise = data?.exercises[index];
  const assoc = useMemo(() => {
    if (exercise?.type !== 'association' || exercise.options.length === 0) return null;
    try {
      return JSON.parse(exercise.options[0]) as { terms: string[]; definitions: string[] };
    } catch {
      return null;
    }
  }, [exercise]);

  useEffect(() => {
    api<ChapterExercises>(`/chapters/${chapterId}/exercises`)
      .then((d) => {
        setData(d);
        const ordre = d.exercises[index]?.type === 'ordre' ? d.exercises[index] : null;
        if (ordre) setOrderItems(ordre.options);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Chargement impossible'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId]);

  useEffect(() => {
    if (exercise?.type === 'ordre') setOrderItems(exercise.options);
    setPairs({});
    setActiveTerm(null);
    setRevealed(false);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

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

  if (!data || !exercise) {
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  function reset() {
    setIndex(0);
    setSelected(null);
    setTyped('');
    setResult(null);
    setScore({ correct: 0, total: 0 });
    setWrongSkills([]);
    setFinished(false);
  }

  function buildAnswer(): string | null {
    switch (exercise!.type) {
      case 'flashcard':
        return selected;
      case 'qcm':
      case 'vrai_faux':
        return selected;
      case 'gap':
      case 'short':
        return typed.trim();
      case 'association':
        return JSON.stringify(pairs);
      case 'ordre':
        return JSON.stringify(orderItems);
      default:
        return selected;
    }
  }

  async function submit(answerOverride?: string) {
    if (checking || result) return;
    const answer = answerOverride ?? buildAnswer();
    if (!answer || answer === 'null') return;
    setChecking(true);
    try {
      const attempt = await api<AttemptResult>(`/exercises/${exercise!.id}/attempt`, {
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

  function moveItem(from: number, to: number) {
    if (to < 0 || to >= orderItems.length || result) return;
    const arr = [...orderItems];
    [arr[from], arr[to]] = [arr[to], arr[from]];
    setOrderItems(arr);
  }

  function pairClickTerm(term: string) {
    if (result || !assoc) return;
    setActiveTerm(term === activeTerm ? null : term);
  }

  function pairClickDefinition(defIndex: number) {
    if (result || !assoc || !activeTerm) return;
    setPairs((p) => ({ ...p, [activeTerm]: assoc.definitions[defIndex] }));
    setActiveTerm(null);
  }

  const stepNum = TYPE_STEP[exercise.type];

  if (finished) {
    const pct = score.total ? Math.round((score.correct / score.total) * 100) : 0;
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Card accent className="p-8 text-center">
          <p className="text-5xl font-extrabold tabular-nums text-text-primary">{pct} %</p>
          <p className="mt-1 text-sm text-text-secondary">
            {score.correct}/{score.total} activités réussies — {data.chapter.title}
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
            <p className="text-sm text-text-secondary">Aucune erreur : parcours maîtrisé, bravo !</p>
          </Card>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="secondary" className="h-11 flex-1" onClick={reset}>
            <RotateCcw size={15} /> Refaire le parcours
          </Button>
          <Button className="h-11 flex-1" onClick={() => navigate(`/cours/${data.course.id}`)}>
            Retour au parcours
          </Button>
        </div>
      </div>
    );
  }

  const answered = Boolean(result);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(`/cours/${id}`)}
          className="flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary"
        >
          ← {data.chapter.title}
        </button>
        <span className="text-xs font-bold tabular-nums text-text-secondary">
          {index + 1} / {data.exercises.length}
        </span>
      </div>

      {/* Carte d'étape du parcours pédagogique */}
      <div className="flex items-center gap-1.5">
        {STEP_LABELS.map((label, i) => (
          <div key={label} className="flex-1">
            <div
              className={cn(
                'h-1.5 rounded-full transition-colors',
                i + 1 < stepNum || answered ? 'bg-success' : i + 1 === stepNum ? 'bg-gradient-to-r from-primary to-blue' : 'bg-bg-secondary',
              )}
            />
            <p className={cn('mt-1 hidden text-center text-[10px] font-semibold sm:block', i + 1 === stepNum ? 'text-primary' : 'text-text-secondary/50')}>
              {label}
            </p>
          </div>
        ))}
      </div>

      <Card className="p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone="primary">{TYPE_LABELS[exercise.type]}</Badge>
          {exercise.skill && <Badge tone="neutral">{exercise.skill}</Badge>}
        </div>

        {exercise.type === 'flashcard' ? (
          <div className="text-center">
            <p className="mb-4 text-2xl font-extrabold tracking-tight text-text-primary">{exercise.prompt}</p>
            {revealed ? (
              <div className="rounded-card border border-primary/40 bg-primary/10 p-4 text-left text-sm leading-relaxed text-text-primary">
                {result ? result.explanation : exercise.options[0] ?? ''}
              </div>
            ) : (
              <p className="text-sm text-text-secondary">Rappelle-toi la définition dans ta tête, puis révèle-la.</p>
            )}
          </div>
        ) : (
          <p className="text-base font-semibold leading-relaxed text-text-primary">{exercise.prompt}</p>
        )}
      </Card>

      {/* --- Formats à options (QCM, vrai/faux) --- */}
      {(exercise.type === 'qcm' || exercise.type === 'vrai_faux') && (
        <div className="space-y-2">
          {exercise.options.map((option, i) => (
            <button
              key={i}
              type="button"
              disabled={answered}
              onClick={() => setSelected(String(i))}
              className={cn(
                'flex w-full items-center gap-3 rounded-btn border px-4 py-3 text-left text-sm font-medium transition-all',
                answered && selected === String(i)
                  ? result?.correct
                    ? 'border-success/50 bg-success/10'
                    : 'border-red-500/50 bg-red-500/10'
                  : selected === String(i)
                    ? 'border-primary bg-primary/10 text-text-primary'
                    : 'border-border bg-surface text-text-primary hover:border-primary/40',
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold',
                  selected === String(i) ? 'border-primary bg-primary text-white' : 'border-border text-text-secondary',
                )}
              >
                {exercise.type === 'vrai_faux' ? (i === 0 ? '✓' : '✗') : String.fromCharCode(65 + i)}
              </span>
              {option}
            </button>
          ))}
        </div>
      )}

      {/* --- Flashcards : auto-évaluation honnête --- */}
      {exercise.type === 'flashcard' && (
        !revealed ? (
          <Button size="lg" className="w-full" onClick={() => setRevealed(true)}>
            <Eye size={16} /> Voir la définition
          </Button>
        ) : !answered ? (
          <div className="flex gap-2">
            <Button variant="success" className="h-12 flex-1" onClick={() => { setSelected('sais'); void submit('sais'); }}>
              Je savais
            </Button>
            <Button variant="reward" className="h-12 flex-1" onClick={() => { setSelected('revoir'); void submit('revoir'); }}>
              À revoir
            </Button>
          </div>
        ) : null
      )}

      {/* --- Formats texte (trous, réponse courte) --- */}
      {(exercise.type === 'gap' || exercise.type === 'short') && (
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (answered ? next() : submit())}
          disabled={answered}
          placeholder={exercise.type === 'gap' ? 'Tape le mot manquant…' : 'Tape le nom de la notion…'}
          className="h-12 w-full rounded-btn border border-border bg-surface px-4 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      )}

      {/* --- Association de notions --- */}
      {exercise.type === 'association' && assoc && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            {assoc.terms.map((term) => (
              <button
                key={term}
                type="button"
                disabled={answered || Boolean(pairs[term])}
                onClick={() => pairClickTerm(term)}
                className={cn(
                  'w-full rounded-btn border px-3 py-2.5 text-left text-xs font-bold transition-all',
                  pairs[term]
                    ? 'border-border bg-bg-secondary text-text-secondary'
                    : activeTerm === term
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border bg-surface text-text-primary hover:border-primary/40',
                )}
              >
                {pairs[term] ? '🔗 ' : ''}{term}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {assoc.definitions.map((def, di) => {
              const used = Object.values(pairs).includes(def);
              return (
                <button
                  key={di}
                  type="button"
                  disabled={answered || used || !activeTerm}
                  onClick={() => pairClickDefinition(di)}
                  className={cn(
                    'w-full rounded-btn border px-3 py-2.5 text-left text-xs font-medium leading-snug transition-all',
                    used
                      ? 'border-border bg-bg-secondary text-text-secondary'
                      : activeTerm
                        ? 'border-cyan/50 bg-cyan/10 text-text-primary hover:border-cyan'
                        : 'border-border bg-surface text-text-secondary',
                  )}
                >
                  {def.length > 90 ? `${def.slice(0, 90)}…` : def}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* --- Remise en ordre --- */}
      {exercise.type === 'ordre' && (
        <div className="space-y-2">
          {orderItems.map((item, i) => (
            <div key={item} className="flex items-center gap-2 rounded-btn border border-border bg-surface px-3 py-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/15 text-xs font-bold text-primary">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text-primary">{item}</span>
              <button type="button" disabled={answered || i === 0} onClick={() => moveItem(i, i - 1)} className="rounded p-1 text-text-secondary hover:text-text-primary disabled:opacity-30" aria-label="Monter">
                <ArrowUp size={14} />
              </button>
              <button type="button" disabled={answered || i === orderItems.length - 1} onClick={() => moveItem(i, i + 1)} className="rounded p-1 text-text-secondary hover:text-text-primary disabled:opacity-30" aria-label="Descendre">
                <ArrowDown size={14} />
              </button>
            </div>
          ))}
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
              {!result.correct && result.expected && ['gap', 'short'].includes(exercise.type) && (
                <p className="mt-1 text-xs text-text-secondary">Réponse attendue : « {result.expected} »</p>
              )}
            </div>
          </div>
        </Card>
      )}

      <div className="flex gap-2">
        {answered ? (
          <Button size="lg" className="flex-1" onClick={next}>
            {index + 1 >= data.exercises.length ? 'Voir mon bilan' : 'Activité suivante →'}
          </Button>
        ) : exercise.type === 'flashcard' ? null : (
          <Button
            size="lg"
            className="flex-1"
            onClick={() => submit()}
            disabled={
              checking ||
              (['qcm', 'vrai_faux'].includes(exercise.type) && !selected) ||
              (['gap', 'short'].includes(exercise.type) && !typed.trim()) ||
              (exercise.type === 'association' && Object.keys(pairs).length < (assoc?.terms.length ?? 0)) ||
              (exercise.type === 'ordre' && orderItems.length === 0)
            }
          >
            {checking ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
            {exercise.type === 'association' ? 'Valider mes associations' : exercise.type === 'ordre' ? 'Valider mon ordre' : 'Vérifier ma réponse'}
          </Button>
        )}
      </div>
    </div>
  );
}

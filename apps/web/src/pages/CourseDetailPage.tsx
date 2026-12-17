import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Circle, ChevronRight, Dumbbell, Lightbulb, Loader2, ScrollText } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { api } from '../lib/api';
import type { Course } from '../lib/types';
import { useToastStore } from '../store/toast';
import { cn } from '../lib/cn';

/** Détail d'un cours : parcours de chapitres, notions clés, progression. */
export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [notFound, setNotFound] = useState(false);
  const navigate = useNavigate();

  async function load() {
    try {
      const { course } = await api<{ course: Course }>(`/courses/${id}`);
      setCourse(course);
    } catch {
      setNotFound(true);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="p-10 text-center">
          <h1 className="text-lg font-bold text-text-primary">Cours introuvable</h1>
          <p className="mt-2 text-sm text-text-secondary">Il a peut-être été supprimé.</p>
          <Link to="/cours" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">← Retour à Mes cours</Link>
        </Card>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  const done = course.chapters.filter((ch) => ch.completedAt).length;
  const progress = course.chapters.length ? Math.round((done / course.chapters.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/cours')}>
          <ArrowLeft size={16} /> Mes cours
        </Button>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <Badge tone="cyan">{course.subject?.name ?? 'Général'}</Badge>
            <h1 className="mt-2 text-xl font-extrabold tracking-tight text-text-primary">{course.title}</h1>
            <p className="mt-1 text-sm text-text-secondary">
              {done}/{course.chapters.length} chapitres terminés · {course.chapters.length} parties
            </p>
          </div>
          <div className="w-full sm:w-48">
            <div className="h-2 overflow-hidden rounded-full bg-bg-secondary">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-blue transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1.5 text-right text-xs font-bold tabular-nums text-text-secondary">{progress} %</p>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {course.chapters.map((ch, i) => {
          const completed = Boolean(ch.completedAt);
          return (
            <Card key={ch.id} className={cn('flex items-center gap-4 p-4', completed && 'border-success/30')}>
              <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-card text-sm font-bold', completed ? 'bg-success/15 text-success' : 'bg-primary/15 text-primary')}>
                {i + 1}
              </span>
              <Link to={`/cours/${course.id}/chapitre/${ch.id}`} className="group min-w-0 flex-1">
                <h3 className="flex items-center gap-2 truncate font-bold text-text-primary group-hover:text-primary">
                  {completed ? <CheckCircle2 size={15} className="shrink-0 text-success" /> : <Circle size={15} className="shrink-0 text-text-secondary" />}
                  {ch.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-text-secondary">{ch.summary || 'Ouvrir le chapitre'}</p>
              </Link>
              {ch.concepts.length > 0 && (
                <span className="hidden items-center gap-1 text-xs text-text-secondary sm:flex">
                  <Lightbulb size={12} /> {ch.concepts.length}
                </span>
              )}
              <Link
                to={`/cours/${course.id}/chapitre/${ch.id}/exercices`}
                onClick={(e) => e.stopPropagation()}
                className="hidden shrink-0 items-center gap-1.5 rounded-btn border px-2.5 py-1.5 text-xs font-bold sm:flex"
                title="Lancer le parcours d'exercices"
                style={ch.exerciseCount > 0 ? { borderColor: 'rgba(139,92,246,.5)', color: '#c4b5fd' } : { borderColor: 'var(--line)', color: 'var(--mut)' }}
              >
                <Dumbbell size={12} /> {ch.exerciseCount > 0 ? `Parcours · ${ch.exerciseCount} activités` : "S'entraîner"}
              </Link>
              <ChevronRight size={16} className="shrink-0 text-text-secondary" />
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/** Vue d'un chapitre : contenu, notions clés, dates et chiffres. */
export function ChapterViewPage() {
  const { id, chapterId } = useParams<{ id: string; chapterId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [busy, setBusy] = useState(false);
  const push = useToastStore((s) => s.push);
  const navigate = useNavigate();

  useEffect(() => {
    api<{ course: Course }>(`/courses/${id}`)
      .then(({ course }) => setCourse(course))
      .catch(() => navigate('/cours', { replace: true }));
  }, [id, navigate]);

  if (!course) {
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const idx = course.chapters.findIndex((ch) => ch.id === chapterId);
  const chapter = course.chapters[idx];
  if (!chapter) {
    navigate(`/cours/${course.id}`, { replace: true });
    return null;
  }

  const completed = Boolean(chapter.completedAt);

  async function toggleCompleted() {
    setBusy(true);
    try {
      const { completed: nowCompleted } = await api<{ completed: boolean }>(
        `/courses/${course!.id}/chapters/${chapter!.id}`,
        { method: 'PATCH', body: JSON.stringify({ completed: !completed }) },
      );
      setCourse((c) =>
        c ? { ...c, chapters: c.chapters.map((ch) => (ch.id === chapter!.id ? { ...ch, completedAt: nowCompleted ? new Date().toISOString() : null } : ch)) } : c,
      );
      push(nowCompleted ? 'Chapitre marqué comme terminé' : 'Chapitre remis en cours', 'success');
    } catch (err) {
      push(err instanceof Error ? err.message : 'Action impossible', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => navigate(`/cours/${course.id}`)} className="flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary">
          <ArrowLeft size={16} /> {course.title}
        </button>
        <span className="text-xs font-semibold text-text-secondary">Chapitre {idx + 1}/{course.chapters.length}</span>
      </div>

      <Card className="p-6">
        <h1 className="text-xl font-extrabold tracking-tight text-text-primary">{chapter.title}</h1>
        {chapter.summary && <p className="mt-2 text-sm leading-relaxed text-text-secondary">{chapter.summary}</p>}
      </Card>

      {chapter.content && (
        <Card className="p-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-text-primary">
            <ScrollText size={15} className="text-primary" /> Contenu du cours
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-text-secondary">
            {chapter.content.split(/\n{2,}|\n/).filter(Boolean).map((p, i) => (
              <p key={i} className="whitespace-pre-line">{p}</p>
            ))}
          </div>
        </Card>
      )}

      {chapter.concepts.length > 0 && (
        <Card className="p-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-text-primary">
            <Lightbulb size={15} className="text-reward" /> Notions clés détectées
          </h2>
          <div className="space-y-3">
            {chapter.concepts.map((c, i) => (
              <div key={i} className="rounded-btn border border-border bg-bg-secondary p-3.5">
                <p className="text-sm font-bold text-text-primary">{c.term}</p>
                <p className="mt-1 text-sm text-text-secondary">{c.definition}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {chapter.facts.length > 0 && (
        <Card className="p-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-text-primary">
            <BookOpen size={15} className="text-cyan" /> Dates et chiffres repérés
          </h2>
          <div className="flex flex-wrap gap-2">
            {chapter.facts.map((f) => (
              <span key={f} className="rounded-full border border-border bg-bg-secondary px-3 py-1 text-xs font-semibold text-text-secondary">{f}</span>
            ))}
          </div>
        </Card>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={toggleCompleted}
          disabled={busy}
          className={cn(
            'flex h-12 flex-1 items-center justify-center gap-2 rounded-btn text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-50',
            completed ? 'border border-success/40 bg-success/10 text-success' : 'bg-gradient-to-r from-primary to-blue text-white shadow-glow',
          )}
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
          {completed ? 'Chapitre terminé — annuler' : 'Marquer ce chapitre comme terminé'}
        </button>
        {idx + 1 < course.chapters.length && (
          <Button variant="secondary" className="h-12 sm:w-48" onClick={() => navigate(`/cours/${course.id}/chapitre/${course.chapters[idx + 1].id}`)}>
            Chapitre suivant →
          </Button>
        )}
      </div>
    </div>
  );
}

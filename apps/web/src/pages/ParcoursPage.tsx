import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, ChevronRight, Compass, Dumbbell, Lightbulb, Play, Plus } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { api } from '../lib/api';
import type { Course, CourseSummary } from '../lib/types';
import { cn } from '../lib/cn';

/**
 * Mes parcours (Phase 4) : le parcours visuel de chaque cours — chapitres
 * reliés entre eux, activités générées depuis le texte collé, états
 * terminé / en cours / à venir.
 */
export function ParcoursPage() {
  const [courses, setCourses] = useState<CourseSummary[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api<{ courses: CourseSummary[] }>('/courses')
      .then(({ courses }) => {
        setCourses(courses);
        const inProgress = courses.find((c) => c.completedChapters < c.chapterCount) ?? courses[0];
        if (inProgress) setSelectedId((cur) => cur ?? inProgress.id);
      })
      .catch(() => setCourses([]));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setCourse(null);
    api<{ course: Course }>(`/courses/${selectedId}`)
      .then(({ course }) => setCourse(course))
      .catch(() => setCourse(null));
  }, [selectedId]);

  if (courses !== null && courses.length === 0) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-card bg-primary/15 text-primary">
            <Compass size={26} />
          </span>
          <h1 className="text-lg font-bold text-text-primary">Aucun parcours pour l'instant</h1>
          <p className="max-w-sm text-sm text-text-secondary">
            Colle le texte de ton cours : ASCEND crée automatiquement un parcours d'apprentissage
            avec flashcards, QCM, vrai/faux, textes à trous, associations et chronologie.
          </p>
          <Button size="lg" onClick={() => navigate('/cours/nouveau')}>
            <Plus size={16} /> Coller mon cours et générer
          </Button>
        </Card>
      </div>
    );
  }

  const nextChapter = course?.chapters.find((ch) => !ch.completedAt && ch.exerciseCount > 0)
    ?? course?.chapters.find((ch) => !ch.completedAt);
  const totalActivities = course?.chapters.reduce((acc, ch) => acc + ch.exerciseCount, 0) ?? 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Mes parcours</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {course ? `${course.chapters.length} chapitres · ${totalActivities} activités générées depuis ton cours` : 'Chargement…'}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('/cours/nouveau')}>
          <Plus size={14} /> Nouveau cours
        </Button>
      </div>

      {courses === null ? (
        <Skeleton className="h-12 w-full" />
      ) : courses.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {courses.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors',
                selectedId === c.id
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border bg-bg-secondary text-text-secondary hover:text-text-primary',
              )}
            >
              {c.title}
            </button>
          ))}
        </div>
      ) : null}

      {nextChapter && (
        <Card accent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="min-w-0">
            <Badge tone="primary">Reprendre</Badge>
            <p className="mt-2 truncate font-bold text-text-primary">{nextChapter.title}</p>
            <p className="text-xs text-text-secondary">
              {nextChapter.exerciseCount > 0
                ? `${nextChapter.exerciseCount} activités t'attendent sur ce chapitre`
                : 'Commençons par la lecture du chapitre'}
            </p>
          </div>
          <Button
            onClick={() =>
              navigate(
                nextChapter.exerciseCount > 0
                  ? `/cours/${course!.id}/chapitre/${nextChapter.id}/exercices`
                  : `/cours/${course!.id}/chapitre/${nextChapter.id}`,
              )
            }
          >
            <Play size={15} /> Continuer
          </Button>
        </Card>
      )}

      {course === null ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : (
        <div className="relative pl-2">
          {course.chapters.map((ch, i) => {
            const completed = Boolean(ch.completedAt);
            const isNext = nextChapter?.id === ch.id;
            return (
              <div key={ch.id} className="relative flex gap-4 pb-5">
                {i < course.chapters.length - 1 && (
                  <span className="absolute left-[19px] top-11 bottom-0 w-0.5 bg-border" aria-hidden />
                )}
                <span
                  className={cn(
                    'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold',
                    completed
                      ? 'border-success/50 bg-success/15 text-success'
                      : isNext
                        ? 'border-transparent bg-gradient-to-br from-primary to-blue text-white shadow-glow'
                        : 'border-border bg-bg-secondary text-text-secondary',
                  )}
                >
                  {completed ? <CheckCircle2 size={17} /> : i + 1}
                </span>
                <Card className={cn('min-w-0 flex-1 p-4', isNext && 'border-primary/50')}>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-bold text-text-primary">{ch.title}</h3>
                    {completed && <Badge tone="success">Terminé</Badge>}
                    {isNext && !completed && <Badge tone="primary">En cours</Badge>}
                  </div>
                  {ch.summary && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-secondary">{ch.summary}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-secondary">
                    {ch.concepts.length > 0 && (
                      <span className="flex items-center gap-1"><Lightbulb size={12} className="text-reward" /> {ch.concepts.length} notions</span>
                    )}
                    <span className="flex items-center gap-1"><Dumbbell size={12} className="text-primary" /> {ch.exerciseCount} activités</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="secondary" size="sm" onClick={() => navigate(`/cours/${course.id}/chapitre/${ch.id}`)}>
                      <BookOpen size={13} /> Comprendre
                    </Button>
                    <Button variant={ch.exerciseCount > 0 ? 'primary' : 'ghost'} size="sm" onClick={() => navigate(`/cours/${course.id}/chapitre/${ch.id}/exercices`)}>
                      <Dumbbell size={13} /> Parcours ({ch.exerciseCount})
                    </Button>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      <Link to="/cours" className="flex items-center justify-center gap-1 text-sm font-semibold text-primary hover:underline">
        Voir tous mes cours <ChevronRight size={14} />
      </Link>
    </div>
  );
}

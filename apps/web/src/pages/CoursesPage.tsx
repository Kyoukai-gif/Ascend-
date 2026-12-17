import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, Clock, Library, Loader2, Plus, Trash2 } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { api } from '../lib/api';
import type { CourseSummary } from '../lib/types';
import { useToastStore } from '../store/toast';

/** Mes cours (Phase 3) : liste réelle depuis l'API, création, suppression. */
export function CoursesPage() {
  const [courses, setCourses] = useState<CourseSummary[] | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const push = useToastStore((s) => s.push);
  const navigate = useNavigate();

  async function load() {
    try {
      const { courses } = await api<{ courses: CourseSummary[] }>('/courses');
      setCourses(courses);
    } catch (err) {
      push(err instanceof Error ? err.message : 'Chargement impossible', 'error');
      setCourses([]);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function remove(id: string) {
    if (!window.confirm('Supprimer ce cours et tous ses chapitres ? Cette action est définitive.')) return;
    setDeleting(id);
    try {
      await api(`/courses/${id}`, { method: 'DELETE' });
      setCourses((cs) => cs?.filter((c) => c.id !== id) ?? null);
      push('Cours supprimé', 'success');
    } catch (err) {
      push(err instanceof Error ? err.message : 'Suppression impossible', 'error');
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Mes cours</h1>
          <p className="mt-1 text-sm text-text-secondary">Ton bibliothèque de cours, stockée dans ton compte.</p>
        </div>
        <Button onClick={() => navigate('/cours/nouveau')}>
          <Plus size={16} /> Nouveau cours
        </Button>
      </div>

      {courses === null ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : courses.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-card bg-primary/15 text-primary">
            <Library size={26} />
          </span>
          <h2 className="text-lg font-bold text-text-primary">Aucun cours pour l'instant</h2>
          <p className="max-w-sm text-sm text-text-secondary">
            Colle le texte de ton cours (PDF, cahier, manuel) : ASCEND le structure en chapitres avec définitions et notions clés.
          </p>
          <Button size="lg" onClick={() => navigate('/cours/nouveau')}>
            <Plus size={16} /> Créer mon premier cours
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {courses.map((course) => (
            <Card key={course.id} className="group flex items-center gap-4 p-4 transition-colors hover:border-primary/40">
              <Link to={`/cours/${course.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card bg-primary/15 text-primary">
                  <BookOpen size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-bold text-text-primary">{course.title}</h3>
                    <Badge tone="cyan">{course.subject}</Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-text-secondary">
                    <Clock size={12} />
                    {course.completedChapters}/{course.chapterCount} chapitres terminés
                  </p>
                </div>
                <ChevronRight size={18} className="shrink-0 text-text-secondary group-hover:text-primary" />
              </Link>
              <button
                type="button"
                onClick={() => remove(course.id)}
                disabled={deleting === course.id}
                aria-label={`Supprimer ${course.title}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-btn text-text-secondary hover:bg-red-500/10 hover:text-red-400"
              >
                {deleting === course.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

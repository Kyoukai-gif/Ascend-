import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, Dumbbell, RotateCcw, TriangleAlert } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { api } from '../lib/api';
import type { CourseSummary } from '../lib/types';

interface ReviewItem {
  skill: string;
  explanation: string;
  chapter: string;
  course: string;
  courseId: string;
  at: string;
}

/** Exercices (Phase 4) : points à retravailler réels + lancement d'entraînement. */
export function ExercicesPage() {
  const [courses, setCourses] = useState<CourseSummary[] | null>(null);
  const [review, setReview] = useState<ReviewItem[] | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api<{ courses: CourseSummary[] }>('/courses').then(({ courses }) => setCourses(courses)).catch(() => setCourses([]));
    api<{ items: ReviewItem[] }>('/review').then(({ items }) => setReview(items)).catch(() => setReview([]));
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Exercices</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Entraîne-toi chapitre par chapitre : QCM, vrai/faux et textes à trous générés depuis ton cours.
        </p>
      </div>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-text-primary">
          <TriangleAlert size={15} className="text-reward" /> À retravailler
        </h2>
        {review === null ? (
          <Skeleton className="h-20 w-full" />
        ) : review.length === 0 ? (
          <Card className="p-5 text-sm text-text-secondary">
            Rien à retravailler pour l'instant : les notions manquées apparaîtront ici après tes entraînements.
          </Card>
        ) : (
          <div className="space-y-2">
            {review.map((item) => (
              <Card key={`${item.skill}-${item.at}`} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="reward">{item.skill}</Badge>
                  <span className="text-xs text-text-secondary">
                    {item.course} · {item.chapter}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.explanation}</p>
                <Link to={`/cours/${item.courseId}`} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  Revoir le chapitre <ChevronRight size={12} />
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-text-primary">
          <Dumbbell size={15} className="text-primary" /> S'entraîner par chapitre
        </h2>
        {courses === null ? (
          <Skeleton className="h-24 w-full" />
        ) : courses.length === 0 ? (
          <Card className="flex flex-col items-center gap-3 p-8 text-center">
            <BookOpen size={24} className="text-primary" />
            <p className="text-sm text-text-secondary">Crée d'abord un cours : les exercices sont générés depuis son contenu.</p>
            <Button onClick={() => navigate('/cours/nouveau')}>Créer un cours</Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {courses.map((course) => (
              <Card key={course.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-text-primary">{course.title}</h3>
                  <Badge tone="cyan">{course.subject}</Badge>
                </div>
                <p className="mt-1 text-xs text-text-secondary">
                  {course.completedChapters}/{course.chapterCount} chapitres terminés
                </p>
                <Button variant="secondary" size="sm" className="mt-3" onClick={() => navigate(`/cours/${course.id}`)}>
                  <RotateCcw size={13} /> Choisir un chapitre
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

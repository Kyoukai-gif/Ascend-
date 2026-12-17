import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, FileText, Loader2, Sparkles, TriangleAlert } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { api } from '../lib/api';
import type { Analysis } from '../lib/types';
import { useToastStore } from '../store/toast';
import { cn } from '../lib/cn';

const SUBJECTS = ['Général', 'Mathématiques', 'Français', 'Histoire', 'Géographie', 'Physique-Chimie', 'Sciences de la vie', 'Anglais', 'Philosophie', 'Économie-Gestion'];

interface DraftChapter {
  title: string;
  summary: string;
  content: string;
}

/** Création de cours (Phase 3) : collage du texte, analyse, correction, validation. */
export function CreateCoursePage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [text, setText] = useState('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Général');
  const [chapters, setChapters] = useState<DraftChapter[]>([]);
  const [busy, setBusy] = useState<'analyze' | 'create' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const push = useToastStore((s) => s.push);
  const navigate = useNavigate();

  async function analyze(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy('analyze');
    try {
      const { analysis } = await api<{ analysis: Analysis }>('/courses/analyze', {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
      setAnalysis(analysis);
      setTitle(analysis.title);
      setSubject(analysis.subject);
      setChapters(analysis.chapters.map(({ title, summary, content }) => ({ title, summary, content })));
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analyse impossible');
    } finally {
      setBusy(null);
    }
  }

  async function create() {
    setError(null);
    setBusy('create');
    try {
      const { course } = await api<{ course: { id: string } }>('/courses', {
        method: 'POST',
        body: JSON.stringify({
          title,
          subject,
          analysisMode: analysis?.analysisMode ?? 'local',
          chapters: chapters.map((ch) => ({ ...ch, concepts: [], facts: [], objectives: [] })),
        }),
      });
      push('Cours créé — il apparaît dans Mes cours', 'success');
      navigate(`/cours/${course.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Création impossible');
    } finally {
      setBusy(null);
    }
  }

  function updateChapter(i: number, patch: Partial<DraftChapter>) {
    setChapters((chs) => chs.map((ch, idx) => (idx === i ? { ...ch, ...patch } : ch)));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => (step === 2 ? setStep(1) : navigate('/cours'))}>
          <ArrowLeft size={16} /> Retour
        </Button>
        <Badge tone="primary">Étape {step}/2 — {step === 1 ? 'Importer le contenu' : 'Vérifier et valider'}</Badge>
      </div>

      {step === 1 && (
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-card bg-primary/15 text-primary">
              <FileText size={20} />
            </span>
            <div>
              <h1 className="text-lg font-bold text-text-primary">Coller le texte du cours</h1>
              <p className="text-sm text-text-secondary">Manuel, PDF copié, notes de cahier… Le formatage sera détecté automatiquement.</p>
            </div>
          </div>
          <form onSubmit={analyze} className="space-y-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
              required
              placeholder={'Colle ici le texte de ton cours.\n\nAstuce : garde les titres de sections (1. Définition, 2. Exemples…)\nl\'analyse détectera les chapitres, définitions, dates et chiffres.'}
              className="w-full rounded-card border border-border bg-bg-secondary p-4 text-sm leading-relaxed text-text-primary placeholder:text-text-secondary/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <div className="flex items-center justify-between text-xs text-text-secondary">
              <span>{text.trim().length} caractères (minimum 50)</span>
              <span>Import PDF et photo : Phases 9-10 (avec l'IA)</span>
            </div>
            {error && <p className="rounded-btn border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={busy !== null || text.trim().length < 50}>
              {busy === 'analyze' ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              Analyser mon cours
            </Button>
          </form>
        </Card>
      )}

      {step === 2 && analysis && (
        <>
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h1 className="text-lg font-bold text-text-primary">Résultat de l'analyse — corrige avant de valider</h1>
              <Badge tone="cyan">Analyse locale</Badge>
            </div>

            {analysis.ambiguities.length > 0 && (
              <div className="mb-4 space-y-2">
                {analysis.ambiguities.map((a) => (
                  <p key={a} className="flex items-start gap-2 rounded-btn border border-reward/30 bg-reward/10 px-3 py-2 text-xs text-reward">
                    <TriangleAlert size={14} className="mt-0.5 shrink-0" /> {a}
                  </p>
                ))}
              </div>
            )}

            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-secondary">Titre du cours</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  className="h-11 w-full rounded-btn border border-border bg-bg-secondary px-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </label>
              <div>
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-secondary">Matière</span>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSubject(s)}
                      className={cn(
                        'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                        subject === s
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-border bg-bg-secondary text-text-secondary hover:text-text-primary',
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {chapters.map((ch, i) => (
              <Card key={i} className="p-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">{i + 1}</span>
                  <input
                    value={ch.title}
                    onChange={(e) => updateChapter(i, { title: e.target.value })}
                    maxLength={120}
                    className="h-9 flex-1 rounded-btn border border-transparent bg-transparent px-2 text-sm font-bold text-text-primary hover:border-border focus:border-primary focus:bg-bg-secondary focus:outline-none"
                  />
                </div>
                <textarea
                  value={ch.summary}
                  onChange={(e) => updateChapter(i, { summary: e.target.value })}
                  rows={2}
                  maxLength={400}
                  className="w-full rounded-btn border border-border bg-bg-secondary p-3 text-xs leading-relaxed text-text-secondary focus:border-primary focus:outline-none"
                  placeholder="Résumé du chapitre"
                />
              </Card>
            ))}
          </div>

          {error && <p className="rounded-btn border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}

          <Button size="lg" className="w-full" onClick={create} disabled={busy !== null || chapters.length === 0}>
            {busy === 'create' ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            Valider et créer le cours ({chapters.length} chapitres)
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-text-secondary">
            <ArrowRight size={12} /> Tu pourras ensuite ajouter exercices et objectifs (Phase 4).
          </p>
        </>
      )}
    </div>
  );
}

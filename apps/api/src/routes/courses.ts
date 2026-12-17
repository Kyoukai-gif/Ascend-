import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzeText } from '../services/analyzer.js';

const analyzeSchema = z.object({
  text: z.string().trim().min(50, 'Colle au moins quelques phrases de ton cours (50 caractères minimum)').max(50_000),
});

const createCourseSchema = z.object({
  title: z.string().trim().min(1, 'Le titre est requis').max(120),
  subject: z.string().trim().min(1).max(60),
  description: z.string().trim().max(500).default(''),
  analysisMode: z.enum(['local', 'ai']).default('local'),
  chapters: z
    .array(
      z.object({
        title: z.string().trim().min(1, 'Chaque chapitre doit avoir un titre').max(120),
        summary: z.string().trim().max(400).default(''),
        content: z.string().max(20_000).default(''),
        concepts: z.array(z.object({ term: z.string().max(80), definition: z.string().max(400) })).max(20).default([]),
        facts: z.array(z.string().max(80)).max(20).default([]),
        objectives: z.array(z.string().max(200)).max(10).default([]),
      }),
    )
    .min(1, 'Le cours doit contenir au moins un chapitre')
    .max(20),
});

function parseChapter(ch: { concepts: string; facts: string; objectives: string }) {
  return {
    concepts: JSON.parse(ch.concepts) as unknown,
    facts: JSON.parse(ch.facts) as unknown,
    objectives: JSON.parse(ch.objectives) as unknown,
  };
}

export function coursesRouter(): Router {
  const router = Router();
  router.use(requireAuth);

  /** Analyse un texte collé et renvoie une proposition éditable (rien n'est enregistré). */
  router.post('/courses/analyze', async (req, res, next) => {
    try {
      const { text } = analyzeSchema.parse(req.body);
      res.json({ analysis: analyzeText(text) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.issues[0]?.message ?? 'Texte invalide' });
        return;
      }
      next(err);
    }
  });

  /** Enregistre le cours validé par l'utilisateur. */
  router.post('/courses', async (req, res, next) => {
    try {
      const data = createCourseSchema.parse(req.body);
      const subject = await prisma.subject.upsert({
        where: { userId_name: { userId: req.user!.id, name: data.subject } },
        update: {},
        create: { userId: req.user!.id, name: data.subject },
      });
      const course = await prisma.course.create({
        data: {
          userId: req.user!.id,
          subjectId: subject.id,
          title: data.title,
          description: data.description,
          analysisMode: data.analysisMode,
          sourceType: 'paste',
          chapters: {
            create: data.chapters.map((ch, i) => ({
              order: i,
              title: ch.title,
              summary: ch.summary,
              content: ch.content,
              concepts: JSON.stringify(ch.concepts),
              facts: JSON.stringify(ch.facts),
              objectives: JSON.stringify(ch.objectives),
            })),
          },
        },
        include: { chapters: { orderBy: { order: 'asc' } }, subject: true },
      });
      res.status(201).json({ course });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.issues[0]?.message ?? 'Données invalides' });
        return;
      }
      next(err);
    }
  });

  router.get('/courses', async (req, res, next) => {
    try {
      const courses = await prisma.course.findMany({
        where: { userId: req.user!.id },
        include: { subject: true, chapters: { orderBy: { order: 'asc' } } },
        orderBy: { updatedAt: 'desc' },
      });
      res.json({
        courses: courses.map((c) => ({
          id: c.id,
          title: c.title,
          subject: c.subject?.name ?? 'Général',
          chapterCount: c.chapters.length,
          completedChapters: c.chapters.filter((ch) => ch.completedAt).length,
          updatedAt: c.updatedAt,
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/courses/:id', async (req, res, next) => {
    try {
      const course = await prisma.course.findFirst({
        where: { id: req.params.id, userId: req.user!.id },
        include: {
          subject: true,
          chapters: {
            orderBy: { order: 'asc' },
            include: { _count: { select: { exercises: true } } },
          },
        },
      });
      if (!course) {
        res.status(404).json({ error: 'Cours introuvable' });
        return;
      }
      res.json({
        course: {
          ...course,
          chapters: course.chapters.map((ch) => ({
            ...ch,
            exerciseCount: ch._count.exercises,
            ...parseChapter(ch),
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/courses/:id', async (req, res, next) => {
    try {
      const deleted = await prisma.course.deleteMany({ where: { id: req.params.id, userId: req.user!.id } });
      if (deleted.count === 0) {
        res.status(404).json({ error: 'Cours introuvable' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/courses/:courseId/chapters/:chapterId', async (req, res, next) => {
    try {
      const schema = z.object({ completed: z.boolean() }).parse(req.body);
      const course = await prisma.course.findFirst({ where: { id: req.params.courseId, userId: req.user!.id } });
      if (!course) {
        res.status(404).json({ error: 'Cours introuvable' });
        return;
      }
      const chapter = await prisma.chapter.update({
        where: { id: req.params.chapterId },
        data: { completedAt: schema.completed ? new Date() : null },
      });
      res.json({ chapterId: chapter.id, completed: Boolean(chapter.completedAt) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: 'Requête invalide' });
        return;
      }
      next(err);
    }
  });

  router.get('/dashboard', async (req, res, next) => {
    try {
      const [courses, chapterAgg] = await Promise.all([
        prisma.course.findMany({
          where: { userId: req.user!.id },
          include: { subject: true, chapters: { orderBy: { order: 'asc' } } },
          orderBy: { updatedAt: 'desc' },
          take: 4,
        }),
        prisma.chapter.findMany({
          where: { course: { userId: req.user!.id } },
          select: { completedAt: true },
        }),
      ]);
      const inProgress = courses
        .filter((c) => c.chapters.length > c.chapters.filter((ch) => ch.completedAt).length)
        .slice(0, 3)
        .map((c) => ({
          id: c.id,
          title: c.title,
          subject: c.subject?.name ?? 'Général',
          progress: Math.round((c.chapters.filter((ch) => ch.completedAt).length / c.chapters.length) * 100),
          nextChapter: c.chapters.find((ch) => !ch.completedAt)?.title ?? null,
        }));
      res.json({
        inProgress,
        totals: {
          courses: courses.length,
          chapters: chapterAgg.length,
          completedChapters: chapterAgg.filter((ch) => ch.completedAt).length,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

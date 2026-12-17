import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { generateExercises } from '../services/exerciseGenerator.js';

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const attemptSchema = z.object({
  answer: z.string().trim().min(1, 'Choisis une réponse').max(2000),
});

/** Compare la réponse de l'utilisateur à la réponse attendue, par format. */
function checkAnswer(type: string, answer: string, expected: string, options: string[]): boolean {
  switch (type) {
    case 'flashcard':
      return answer === 'sais';
    case 'qcm':
    case 'vrai_faux':
      return answer === expected;
    case 'gap':
    case 'short': {
      const normalized = normalize(answer);
      const expectedNormalized = normalize(expected);
      return (
        normalized === expectedNormalized ||
        (expectedNormalized.length > 5 && normalized.includes(expectedNormalized))
      );
    }
    case 'association': {
      try {
        const submitted = JSON.parse(answer) as Record<string, string>;
        const expectedMap = JSON.parse(expected) as Record<string, string>;
        return Object.keys(expectedMap).every((k) => submitted[k] === expectedMap[k]);
      } catch {
        return false;
      }
    }
    case 'ordre': {
      try {
        const submitted = JSON.parse(answer) as string[];
        const expectedOrder = JSON.parse(expected) as string[];
        return (
          Array.isArray(submitted) &&
          submitted.length === expectedOrder.length &&
          submitted.every((item, i) => normalize(item) === normalize(expectedOrder[i]))
        );
      } catch {
        return false;
      }
    }
    default:
      return answer === expected;
  }
}

export function exercisesRouter(): Router {
  const router = Router();
  router.use(requireAuth);

  /** Exercices d'un chapitre — générés localement au premier accès si absents. */
  router.get('/chapters/:chapterId/exercises', async (req, res, next) => {
    try {
      const chapter = await prisma.chapter.findFirst({
        where: { id: req.params.chapterId, course: { userId: req.user!.id } },
        include: { course: { select: { id: true, title: true } }, exercises: { orderBy: { order: 'asc' } } },
      });
      if (!chapter) {
        res.status(404).json({ error: 'Chapitre introuvable' });
        return;
      }

      if (chapter.exercises.length === 0) {
        const concepts = JSON.parse(chapter.concepts) as Array<{ term: string; definition: string }>;
        const facts = JSON.parse(chapter.facts) as string[];
        const generated = generateExercises({
          title: chapter.title,
          content: chapter.content,
          concepts,
          facts,
        });
        if (generated.length === 0) {
          res.status(422).json({
            error: "Ce chapitre ne contient pas assez de notions pour générer des exercices. Ajoute des définitions dans le cours (format « X est … ») ou génère le contenu avec l'IA en Phase 9.",
          });
          return;
        }
        await prisma.exercise.createMany({
          data: generated.map((g) => ({
            chapterId: chapter.id,
            order: g.order,
            type: g.type,
            prompt: g.prompt,
            options: JSON.stringify(g.options),
            answer: g.answer,
            explanation: g.explanation,
            difficulty: g.difficulty,
            skill: g.skill,
          })),
        });
        chapter.exercises = await prisma.exercise.findMany({
          where: { chapterId: chapter.id },
          orderBy: { order: 'asc' },
        });
      }

      // Dernier résultat de l'utilisateur par exercice, pour l'état d'entraînement.
      const attempts = await prisma.exerciseAttempt.findMany({
        where: { userId: req.user!.id, exerciseId: { in: chapter.exercises.map((e) => e.id) } },
        orderBy: { createdAt: 'desc' },
      });
      const lastByExercise = new Map<string, boolean>();
      for (const a of attempts) {
        if (!lastByExercise.has(a.exerciseId)) lastByExercise.set(a.exerciseId, a.correct);
      }

      res.json({
        course: chapter.course,
        chapter: { id: chapter.id, title: chapter.title },
        exercises: chapter.exercises.map((e) => ({
          id: e.id,
          type: e.type,
          prompt: e.prompt,
          options: JSON.parse(e.options) as string[],
          difficulty: e.difficulty,
          skill: e.skill,
          lastResult: lastByExercise.get(e.id) ?? null,
        })),
        total: chapter.exercises.length,
      });
    } catch (err) {
      next(err);
    }
  });

  /** Correction d'une réponse : vérification côté serveur, jamais côté client. */
  router.post('/exercises/:id/attempt', async (req, res, next) => {
    try {
      const { answer } = attemptSchema.parse(req.body);
      const exercise = await prisma.exercise.findFirst({
        where: { id: req.params.id, chapter: { course: { userId: req.user!.id } } },
      });
      if (!exercise) {
        res.status(404).json({ error: 'Exercice introuvable' });
        return;
      }

      const expected = exercise.answer;
      const options = JSON.parse(exercise.options) as string[];
      const correct = checkAnswer(exercise.type, answer, expected, options);

      await prisma.exerciseAttempt.create({
        data: { exerciseId: exercise.id, userId: req.user!.id, correct, answer },
      });

      res.json({
        correct,
        explanation: exercise.explanation,
        skill: exercise.skill,
        expected:
          correct || ['association', 'ordre'].includes(exercise.type)
            ? undefined
            : exercise.type === 'qcm' || exercise.type === 'vrai_faux'
              ? (JSON.parse(exercise.options) as string[])[Number(expected)] ?? undefined
              : expected,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.issues[0]?.message ?? 'Réponse invalide' });
        return;
      }
      next(err);
    }
  });

  /** Points à retravailler : notions ratées récemment, dédupliquées. */
  router.get('/review', async (req, res, next) => {
    try {
      const wrongAttempts = await prisma.exerciseAttempt.findMany({
        where: { userId: req.user!.id, correct: false },
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          exercise: {
            select: { skill: true, prompt: true, explanation: true, chapter: { select: { title: true, courseId: true, course: { select: { title: true } } } } },
          },
        },
      });
      const seen = new Set<string>();
      const reviewItems = [];
      for (const attempt of wrongAttempts) {
        const key = attempt.exercise.skill || attempt.exercise.prompt.slice(0, 40);
        if (seen.has(key)) continue;
        seen.add(key);
        reviewItems.push({
          skill: attempt.exercise.skill || 'Notion à revoir',
          prompt: attempt.exercise.prompt,
          explanation: attempt.exercise.explanation,
          chapter: attempt.exercise.chapter.title,
          course: attempt.exercise.chapter.course.title,
          courseId: attempt.exercise.chapter.courseId,
          at: attempt.createdAt,
        });
        if (reviewItems.length >= 8) break;
      }
      res.json({ items: reviewItems });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

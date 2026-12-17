import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Le prénom est requis').max(40),
});

const settingsSchema = z
  .object({
    dailyXpGoal: z.number().int().min(10).max(500),
    theme: z.enum(['dark', 'light']),
    weeklyReminder: z.boolean(),
  })
  .partial();

export function profileRouter(): Router {
  const router = Router();
  router.use(requireAuth);

  router.patch('/profile', async (req, res, next) => {
    try {
      const data = profileSchema.parse(req.body);
      const user = await prisma.user.update({
        where: { id: req.user!.id },
        data: { name: data.name },
        include: { settings: true },
      });
      res.json({ user: { id: user.id, name: user.name, email: user.email, isDemo: user.isDemo } });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.issues[0]?.message ?? 'Données invalides' });
        return;
      }
      next(err);
    }
  });

  router.patch('/settings', async (req, res, next) => {
    try {
      const data = settingsSchema.parse(req.body);
      const settings = await prisma.userSettings.upsert({
        where: { userId: req.user!.id },
        update: data,
        create: { userId: req.user!.id, ...data },
      });
      res.json({
        settings: {
          dailyXpGoal: settings.dailyXpGoal,
          theme: settings.theme,
          weeklyReminder: settings.weeklyReminder,
        },
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: 'Paramètres invalides' });
        return;
      }
      next(err);
    }
  });

  return router;
}

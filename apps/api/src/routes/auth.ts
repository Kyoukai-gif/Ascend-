import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { createSession, destroySession, resolveSessionUser, SESSION_COOKIE } from '../lib/session.js';
import type { Env } from '../config/env.js';

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Le prénom est requis').max(40),
  email: z.string().trim().toLowerCase().email('Adresse e-mail invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères').max(128),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Adresse e-mail invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

/** Shape publique d'un utilisateur — jamais de hash ni de donnée interne. */
function publicUser(user: { id: string; name: string; email: string; isDemo: boolean; settings: { dailyXpGoal: number; theme: string; weeklyReminder: boolean } | null }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isDemo: user.isDemo,
    settings: user.settings ?? { dailyXpGoal: 50, theme: 'dark', weeklyReminder: false },
  };
}

export function authRouter(env: Env): Router {
  const router = Router();

  router.post('/register', async (req, res, next) => {
    try {
      const data = registerSchema.parse(req.body);
      const existing = await prisma.user.findUnique({ where: { email: data.email } });
      if (existing) {
        res.status(409).json({ error: 'Un compte existe déjà avec cette adresse e-mail' });
        return;
      }
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash: await hashPassword(data.password),
          settings: { create: {} },
        },
        include: { settings: true },
      });
      await createSession(res, user.id);
      res.status(201).json({ user: publicUser(user) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.issues[0]?.message ?? 'Données invalides' });
        return;
      }
      next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const data = loginSchema.parse(req.body);
      const user = await prisma.user.findUnique({ where: { email: data.email }, include: { settings: true } });
      const valid = user ? await verifyPassword(data.password, user.passwordHash) : false;
      if (!user || !valid) {
        res.status(401).json({ error: 'E-mail ou mot de passe incorrect' });
        return;
      }
      await createSession(res, user.id);
      res.json({ user: publicUser(user) });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: err.issues[0]?.message ?? 'Données invalides' });
        return;
      }
      next(err);
    }
  });

  router.post('/demo', async (req, res, next) => {
    try {
      if (!env.DEMO_MODE) {
        res.status(403).json({ error: 'Mode démo désactivé' });
        return;
      }
      const user = await prisma.user.upsert({
        where: { email: 'demo@ascend.app' },
        update: {},
        create: {
          name: 'Léa',
          email: 'demo@ascend.app',
          passwordHash: await hashPassword('demo-ascend-2026'),
          isDemo: true,
          settings: { create: { dailyXpGoal: 50 } },
        },
        include: { settings: true },
      });
      await createSession(res, user.id);
      res.json({ user: publicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  router.post('/logout', async (req, res, next) => {
    try {
      await destroySession(res, req.cookies?.[SESSION_COOKIE]);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', async (req, res, next) => {
    try {
      const user = await resolveSessionUser(req.cookies?.[SESSION_COOKIE]);
      if (!user) {
        res.status(401).json({ error: 'Non connecté' });
        return;
      }
      res.json({ user: publicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { loadEnv } from './config/env.js';
import { prisma } from './lib/prisma.js';
import { resolveSessionUser, SESSION_COOKIE } from './lib/session.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { profileRouter } from './routes/profile.js';
import { coursesRouter } from './routes/courses.js';
import { exercisesRouter } from './routes/exercises.js';
import { errorHandler } from './middleware/errorHandler.js';

function main(): void {
  const env = loadEnv();
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: env.CORS_ORIGIN.split(','), credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use(async (req, _res, next) => {
    try {
      const user = await resolveSessionUser(req.cookies?.[SESSION_COOKIE]);
      if (user) req.user = user;
    } catch (err) {
      next(err);
      return;
    }
    next();
  });

  app.use('/api', healthRouter(env));
  app.use('/api/auth', authRouter(env));
  app.use('/api', profileRouter());
  app.use('/api', coursesRouter());
  app.use('/api', exercisesRouter());

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route introuvable' });
  });

  app.use(errorHandler);

  app.listen(env.PORT, () => {
    console.log(`[ascend-api] écoute sur http://localhost:${env.PORT} (demo=${env.DEMO_MODE})`);
  });
}

try {
  main();
} catch (err) {
  console.error('[ascend-api] démarrage impossible:', err instanceof Error ? err.message : err);
  void prisma.$disconnect();
  process.exit(1);
}

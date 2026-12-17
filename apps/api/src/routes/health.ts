import { Router } from 'express';
import type { Env } from '../config/env.js';

/**
 * État de santé de l'API et mode courant.
 * `demo` indique au frontend qu'il doit afficher des données fictives
 * clairement identifiées tant qu'aucune infrastructure n'est connectée.
 */
export function healthRouter(env: Env): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'ascend-api',
      version: '0.1.0',
      demo: env.DEMO_MODE,
      env: env.NODE_ENV,
    });
  });

  return router;
}

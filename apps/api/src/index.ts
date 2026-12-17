import express from 'express';
import cors from 'cors';
import { loadEnv } from './config/env.js';
import { healthRouter } from './routes/health.js';
import { errorHandler } from './middleware/errorHandler.js';

function main(): void {
  const env = loadEnv();
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: env.CORS_ORIGIN.split(','), credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', healthRouter(env));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route introuvable' });
  });

  app.use(errorHandler);

  app.listen(env.PORT, () => {
    console.log(`[ascend-api] écoute sur http://localhost:${env.PORT} (demo=${env.DEMO_MODE})`);
  });
}

main();

import type { NextFunction, Request, Response } from 'express';
import type { User } from '@prisma/client';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/** Bloque l'accès aux routes nécessitant une session valide. */
export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Connexion requise' });
    return;
  }
  next();
}

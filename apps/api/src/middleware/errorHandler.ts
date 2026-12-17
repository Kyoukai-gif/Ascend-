import { NextFunction, Request, Response } from 'express';

/**
 * Middleware d'erreur central : aucune pile d'exécution ni détail interne
 * n'est renvoyé au client (pas de fuite d'informations sensibles).
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
  const message =
    status < 500 && err instanceof Error && err.message ? err.message : 'Erreur interne du serveur';
  if (status >= 500) {
    console.error('[api] erreur non gérée:', err);
  }
  res.status(status).json({ error: message });
}

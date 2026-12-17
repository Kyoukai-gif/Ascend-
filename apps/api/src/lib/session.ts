import { createHash, randomBytes } from 'node:crypto';
import type { Response } from 'express';
import { prisma } from './prisma.js';

const SESSION_TTL_DAYS = 30;
export const SESSION_COOKIE = 'ascend_session';

/** Un token aléatoire est envoyé au client ; seul son SHA-256 est stocké. */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Crée une session en base et pose le cookie httpOnly. */
export async function createSession(res: Response, userId: string): Promise<void> {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

/** Supprime la session courante et expire le cookie. */
export async function destroySession(res: Response, token: string | undefined): Promise<void> {
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}

/** Retrouve l'utilisateur d'une session valide, ou null. */
export async function resolveSessionUser(token: string | undefined) {
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { settings: true } } },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

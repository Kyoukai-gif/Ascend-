import { PrismaClient } from '@prisma/client';

/** Client Prisma unique pour tout le process. */
export const prisma = new PrismaClient();

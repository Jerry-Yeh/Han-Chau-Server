import { afterAll, beforeEach, vi } from 'vitest';

import { prisma } from '../src/lib/prisma';

// Only Firebase token verification is faked: the bearer token value is the user id,
// so `Authorization: Bearer user-a` authenticates as user `user-a`.
vi.mock('firebase-admin/auth', () => ({
  getAuth: () => ({
    verifyIdToken: async (token: string) => ({ uid: token }),
  }),
}));

beforeEach(async () => {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
  `;
  const tableNames = tables.map(({ tablename }) => `"${tablename}"`).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${tableNames} CASCADE`);
});

afterAll(async () => {
  await prisma.$disconnect();
});

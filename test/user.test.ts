import request from 'supertest';
import { describe, expect, it } from 'vitest';

import app from '../src/app';
import { prisma } from '../src/lib/prisma';

const auth = (userId: string) => ({ Authorization: `Bearer ${userId}` });

const profile = { name: 'Amy', height: 165, weight: 55 };

describe('users', () => {
  it('rejects requests without a token', async () => {
    await prisma.user.create({ data: { id: 'user-a', name: 'Amy' } });

    const read = await request(app).get('/api/users/user-a');
    const created = await request(app)
      .post('/api/users')
      .send({ ...profile, id: 'user-b' });

    expect(read.status).toBe(401);
    expect(created.status).toBe(401);
    expect(await prisma.user.count()).toBe(1);
  });

  it("returns the signed-in user's own profile", async () => {
    await prisma.user.create({ data: { id: 'user-a', ...profile } });

    const res = await request(app).get('/api/users/user-a').set(auth('user-a'));

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 'user-a', ...profile });
  });

  it('returns 404 when the signed-in user has not registered yet', async () => {
    const res = await request(app).get('/api/users/user-a').set(auth('user-a'));

    expect(res.status).toBe(404);
  });

  it("returns 403 for another user's id, whether or not it exists", async () => {
    await prisma.user.create({ data: { id: 'user-b', name: 'Bob' } });

    const existing = await request(app).get('/api/users/user-b').set(auth('user-a'));
    const missing = await request(app).get('/api/users/user-c').set(auth('user-a'));

    expect(existing.status).toBe(403);
    expect(existing.body).toEqual({ message: 'Forbidden' });
    expect(missing.status).toBe(403);
  });

  it('creates the user under the token id, ignoring an id in the body', async () => {
    const res = await request(app)
      .post('/api/users')
      .set(auth('user-a'))
      .send({ ...profile, id: 'user-b' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 'user-a', ...profile });
    expect(await prisma.user.findMany({ select: { id: true } })).toEqual([{ id: 'user-a' }]);
  });
});

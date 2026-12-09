import request from 'supertest';
import { describe, expect, it } from 'vitest';

import app from '../src/app';
import { prisma } from '../src/lib/prisma';

const createUserWithPlan = async (userId: string, planName: string) => {
  await prisma.user.create({ data: { id: userId, name: userId } });
  return prisma.workoutPlan.create({ data: { userId, name: planName } });
};

describe('workout plans', () => {
  it('rejects a request without a token', async () => {
    const res = await request(app).get('/api/workout-plans');

    expect(res.status).toBe(401);
  });

  it("lists only the authenticated user's plans", async () => {
    const ownPlan = await createUserWithPlan('user-a', 'Push day');
    await createUserWithPlan('user-b', 'Leg day');

    const res = await request(app).get('/api/workout-plans').set('Authorization', 'Bearer user-a');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.data).toEqual([{ id: ownPlan.id, name: 'Push day', exerciseList: [] }]);
  });

  it("returns 404 for another user's plan", async () => {
    await createUserWithPlan('user-a', 'Push day');
    const otherPlan = await createUserWithPlan('user-b', 'Leg day');

    const res = await request(app)
      .get(`/api/workout-plans/${otherPlan.id}`)
      .set('Authorization', 'Bearer user-a');

    expect(res.status).toBe(404);
  });
});

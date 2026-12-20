import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { ExerciseLevel } from '@prisma/client';

import app from '../src/app';
import { prisma } from '../src/lib/prisma';

const createUserWithPlan = async (userId: string, planName: string) => {
  await prisma.user.create({ data: { id: userId, name: userId } });
  return prisma.workoutPlan.create({ data: { userId, name: planName } });
};

const createExercises = (...ids: number[]) =>
  prisma.exercise.createMany({
    data: ids.map((id) => ({
      id,
      nameEn: `exercise-${id}`,
      nameZh: `exercise-${id}`,
      level: ExerciseLevel.BEGINNER,
      modality: 0,
      upperLowerCore: 0,
      pushPull: 0,
      joint: 0,
    })),
  });

const anyId = expect.any(String);

const auth = (userId: string) => ({ Authorization: `Bearer ${userId}` });

const createPlanViaApi = async (userId: string, body: object) => {
  const res = await request(app).post('/api/workout-plans').set(auth(userId)).send(body);
  expect(res.status).toBe(201);
  return res.body;
};

describe('workout plans', () => {
  it('creates a plan from exerciseId and returns Plan Exercise ids on list and detail', async () => {
    await prisma.user.create({ data: { id: 'user-a', name: 'user-a' } });
    await createExercises(1, 2);

    const created = await request(app)
      .post('/api/workout-plans')
      .set('Authorization', 'Bearer user-a')
      .send({
        name: 'Push day',
        exerciseList: [
          { exerciseId: 1, sets: 3, reps: 10 },
          { exerciseId: 2, sets: 4, reps: 8 },
        ],
      });

    expect(created.status).toBe(201);
    const expectedPlan = {
      id: created.body.id,
      name: 'Push day',
      exerciseList: [
        { id: anyId, exerciseId: 1, sets: 3, reps: 10 },
        { id: anyId, exerciseId: 2, sets: 4, reps: 8 },
      ],
    };

    const list = await request(app).get('/api/workout-plans').set('Authorization', 'Bearer user-a');
    expect(list.body.data).toEqual([expectedPlan]);

    const detail = await request(app)
      .get(`/api/workout-plans/${created.body.id}`)
      .set('Authorization', 'Bearer user-a');
    expect(detail.body).toEqual(expectedPlan);
  });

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

  describe('PATCH /:id', () => {
    it('renames the plan and leaves its Plan Exercises unchanged', async () => {
      await prisma.user.create({ data: { id: 'user-a', name: 'user-a' } });
      await createExercises(1);
      const plan = await createPlanViaApi('user-a', {
        name: 'Push day',
        exerciseList: [{ exerciseId: 1, sets: 3, reps: 10 }],
      });

      const res = await request(app)
        .patch(`/api/workout-plans/${plan.id}`)
        .set(auth('user-a'))
        .send({ name: 'Chest day' });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ ...plan, name: 'Chest day' });
    });

    it('replaces the whole exerciseList with new backend-generated ids, ignoring client ids', async () => {
      await prisma.user.create({ data: { id: 'user-a', name: 'user-a' } });
      await createExercises(1, 2, 3);
      const plan = await createPlanViaApi('user-a', {
        name: 'Push day',
        exerciseList: [
          { exerciseId: 1, sets: 3, reps: 10 },
          { exerciseId: 2, sets: 3, reps: 10 },
        ],
      });
      const oldIds = plan.exerciseList.map((e: { id: string }) => e.id);

      const res = await request(app)
        .patch(`/api/workout-plans/${plan.id}`)
        .set(auth('user-a'))
        .send({
          exerciseList: [
            { id: oldIds[0], exerciseId: 3, sets: 5, reps: 5 },
            { id: 'client-made-id', exerciseId: 3, sets: 2, reps: 12 },
          ],
        });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: plan.id,
        name: 'Push day',
        exerciseList: [
          { id: anyId, exerciseId: 3, sets: 5, reps: 5 },
          { id: anyId, exerciseId: 3, sets: 2, reps: 12 },
        ],
      });
      const newIds = res.body.exerciseList.map((e: { id: string }) => e.id);
      expect(newIds).not.toContain(oldIds[0]);
      expect(newIds).not.toContain('client-made-id');
      expect(new Set(newIds).size).toBe(2);

      const detail = await request(app).get(`/api/workout-plans/${plan.id}`).set(auth('user-a'));
      expect(detail.body).toEqual(res.body);
    });

    it.each([
      ['an empty name', { name: '' }],
      ['non-positive sets', { exerciseList: [{ exerciseId: 1, sets: 0, reps: 10 }] }],
      ['non-positive reps', { exerciseList: [{ exerciseId: 1, sets: 3, reps: -1 }] }],
    ])('rejects %s with 400 and leaves the plan unchanged', async (_case, body) => {
      await prisma.user.create({ data: { id: 'user-a', name: 'user-a' } });
      await createExercises(1);
      const plan = await createPlanViaApi('user-a', {
        name: 'Push day',
        exerciseList: [{ exerciseId: 1, sets: 3, reps: 10 }],
      });

      const res = await request(app)
        .patch(`/api/workout-plans/${plan.id}`)
        .set(auth('user-a'))
        .send(body);

      expect(res.status).toBe(400);
      const detail = await request(app).get(`/api/workout-plans/${plan.id}`).set(auth('user-a'));
      expect(detail.body).toEqual(plan);
    });

    it("returns 404 for another user's plan and leaves it unchanged", async () => {
      await prisma.user.createMany({
        data: [
          { id: 'user-a', name: 'user-a' },
          { id: 'user-b', name: 'user-b' },
        ],
      });
      await createExercises(1, 2);
      const otherPlan = await createPlanViaApi('user-b', {
        name: 'Leg day',
        exerciseList: [{ exerciseId: 1, sets: 3, reps: 10 }],
      });

      const res = await request(app)
        .patch(`/api/workout-plans/${otherPlan.id}`)
        .set(auth('user-a'))
        .send({ name: 'Hijacked', exerciseList: [{ exerciseId: 2, sets: 1, reps: 1 }] });

      expect(res.status).toBe(404);
      const detail = await request(app)
        .get(`/api/workout-plans/${otherPlan.id}`)
        .set(auth('user-b'));
      expect(detail.body).toEqual(otherPlan);
    });
  });
});

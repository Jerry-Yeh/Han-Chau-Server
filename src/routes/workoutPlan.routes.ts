import { Router, Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';

import { prisma } from '../lib/prisma';
import {
  GetWorkoutPlansQuerySchema,
  PatchWorkoutPlanParamsSchema,
  PostWorkoutPlanParamsSchema,
  WorkoutPlanIdParamsSchema,
} from '../schemas/workoutPlan.schema';

const router = Router();

const workoutPlanSelect = {
  id: true,
  name: true,
  exerciseList: { select: { id: true, exerciseId: true, sets: true, reps: true } },
} satisfies Prisma.WorkoutPlanSelect;

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { offset, limit } = GetWorkoutPlansQuerySchema.parse(req.query);
    const userId = req.user!.id;

    const [data, total] = await Promise.all([
      prisma.workoutPlan.findMany({
        where: { userId },
        skip: offset,
        take: limit,
        select: workoutPlanSelect,
      }),
      prisma.workoutPlan.count({ where: { userId } }),
    ]);

    res.json({
      data,
      total,
      offset,
      limit,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = WorkoutPlanIdParamsSchema.parse(req.params);
    const userId = req.user!.id;

    const plan = await prisma.workoutPlan.findUniqueOrThrow({
      where: { id, userId },
      select: workoutPlanSelect,
    });

    res.json(plan);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, exerciseList } = PostWorkoutPlanParamsSchema.parse(req.body);
    const userId = req.user!.id;

    const workoutPlan = await prisma.workoutPlan.create({
      data: {
        userId,
        name,
        exerciseList: {
          create: exerciseList,
        },
      },
      select: workoutPlanSelect,
    });

    res.status(201).json(workoutPlan);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = WorkoutPlanIdParamsSchema.parse(req.params);
    const { name, exerciseList } = PatchWorkoutPlanParamsSchema.parse(req.body);
    const userId = req.user!.id;

    // A nested write runs in one transaction: the old Plan Exercises are only removed
    // if the new ones are created.
    const plan = await prisma.workoutPlan.update({
      where: { id, userId },
      data: {
        name,
        exerciseList: exerciseList && { deleteMany: {}, create: exerciseList },
      },
      select: workoutPlanSelect,
    });

    res.json(plan);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = WorkoutPlanIdParamsSchema.parse(req.params);
    const userId = req.user!.id;

    await prisma.workoutPlan.delete({ where: { id, userId } });

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;

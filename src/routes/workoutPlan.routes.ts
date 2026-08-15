import { Router, Request, Response, NextFunction } from 'express';

import { prisma } from '../lib/prisma';
import {
  GetWorkoutPlansQuerySchema,
  PostWorkoutPlanParamsSchema,
} from '../schemas/workoutPlan.schema';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { offset, limit } = GetWorkoutPlansQuerySchema.parse(req.query);
    const userId = req.user!.id;

    const [data, total] = await Promise.all([
      prisma.workoutPlan.findMany({
        where: { userId },
        skip: offset,
        take: limit,
        include: {
          exerciseList: { select: { exerciseId: true, sets: true, reps: true } },
        },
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

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, exerciseList } = PostWorkoutPlanParamsSchema.parse(req.body);
    const userId = req.user!.id;

    const workoutPlan = await prisma.workoutPlan.create({
      data: {
        userId,
        name,
        exerciseList: {
          create: exerciseList.map(({ id, sets, reps }) => ({
            exerciseId: id,
            sets,
            reps,
          })),
        },
      },
      include: {
        exerciseList: { select: { exerciseId: true, sets: true, reps: true } },
      },
    });

    res.status(201).json(workoutPlan);
  } catch (err) {
    next(err);
  }
});

export default router;

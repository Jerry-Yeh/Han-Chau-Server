import { Router, Request, Response, NextFunction } from 'express';

import { prisma } from '../lib/prisma';
import { PostWorkoutRecordParamsSchema } from '../schemas/workoutRecord.schema';

const router = Router();

router.get('/', async (req, res) => {
  res.json({
    message: 'Get all records',
  });
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { planId, note, date, exerciseList } = PostWorkoutRecordParamsSchema.parse(req.body);
    const userId = req.user!.id;
    const workoutRecord = await prisma.workoutRecord.create({
      data: {
        userId,
        planId,
        note,
        date,
        exerciseList: {
          create: exerciseList.map(({ exerciseId, sets }) => ({
            exerciseId,
            sets: {
              create: sets.map(({ weight, reps }) => ({
                weight,
                reps,
              })),
            },
          })),
        },
      }
    });

    res.status(201).json(workoutRecord);
  } catch (err) {
    next(err);
  }
});

export default router;

import { Router, Request, Response, NextFunction } from "express";

import { prisma } from "../lib/prisma";
import { GetExercisesQuerySchema, GetExerciseParamsSchema } from "../schemas/exercise.schema";

const router = Router();

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { offset, limit } = GetExercisesQuerySchema.parse(req.query);

    const [data, total] = await Promise.all([
      prisma.exercise.findMany({
        skip: offset,
        take: limit,
        include: {
          muscles: { select: { muscleId: true } },
        },
      }),
      prisma.exercise.count(),
    ]);

    res.json({
      data: data.map((exercise) => ({
        ...exercise,
        muscleIds: exercise.muscles.map((m) => m.muscleId),
      })),
      total,
      offset,
      limit,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = GetExerciseParamsSchema.parse(req.params);
    const exercise = await prisma.exercise.findUnique({
      where: { id },
      include: {
        muscles: { select: { muscleId: true } },
      },
    });

    if (!exercise) {
      res.status(404).json({ message: "Exercise not found" });
      return;
    }

    res.json({
      ...exercise,
      muscleIds: exercise.muscles.map((m) => m.muscleId),
    });
  } catch (err) {
    next(err);
  }
});

export default router;

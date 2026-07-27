import { Router, Request, Response, NextFunction } from 'express';

import { prisma } from '../lib/prisma';
import { PostUserParamsSchema } from '../schemas/user.schema';

const router = Router();

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: String(req.params.id) } });

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, name, height, weight, gender, birth, amount, level, targetWeight, login } =
      PostUserParamsSchema.parse(req.body);

    const user = await prisma.user.create({
      data: {
        id,
        name,
        height,
        weight,
        gender,
        birth,
        amount,
        level,
        targetWeight,
        login,
      },
    });

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
});

export default router;

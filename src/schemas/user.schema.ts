import { z } from 'zod';

import { Gender, Amount, Level, Login } from '@prisma/client';
import { toZodEnum } from '.';

export const PostUserParamsSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(255),
  height: z.number().positive(),
  weight: z.number().positive(),
  gender: toZodEnum(Gender).optional(),
  birth: z.coerce.date().optional(),
  amount: toZodEnum(Amount).optional(),
  level: toZodEnum(Level).optional(),
  targetWeight: z.number().positive().optional(),
  login: toZodEnum(Login).optional(),
});

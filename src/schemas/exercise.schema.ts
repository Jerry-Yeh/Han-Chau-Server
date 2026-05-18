import { z } from "zod";

export const GetExercisesQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const GetExerciseParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type GetExercisesQuery = z.infer<typeof GetExercisesQuerySchema>;
export type GetExerciseParams = z.infer<typeof GetExerciseParamsSchema>;

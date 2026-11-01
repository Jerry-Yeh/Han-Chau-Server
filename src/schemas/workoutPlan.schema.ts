import { z } from 'zod';

export const GetWorkoutPlansQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const WorkoutPlanIdParamsSchema = z.object({
  id: z.uuid(),
});

export const PostWorkoutPlanParamsSchema = z.object({
  name: z.string().min(1).max(255),
  exerciseList: z.array(
    z.object({
      id: z.number().int().positive(),
      sets: z.number().int().positive(),
      reps: z.number().int().positive(),
    }),
  ),
});

export type WorkoutPlanIdParams = z.infer<typeof WorkoutPlanIdParamsSchema>;
export type PostWorkoutPlanParams = z.infer<typeof PostWorkoutPlanParamsSchema>;

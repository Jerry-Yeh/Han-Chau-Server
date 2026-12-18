import { z } from 'zod';

export const GetWorkoutPlansQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const WorkoutPlanIdParamsSchema = z.object({
  id: z.uuid(),
});

// Unknown keys (such as a client-sent Plan Exercise `id`) are stripped: the backend generates ids.
const PlanExerciseListSchema = z.array(
  z.object({
    exerciseId: z.number().int().positive(),
    sets: z.number().int().positive(),
    reps: z.number().int().positive(),
  }),
);

export const PostWorkoutPlanParamsSchema = z.object({
  name: z.string().min(1).max(255),
  exerciseList: PlanExerciseListSchema,
});

export const PatchWorkoutPlanParamsSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  exerciseList: PlanExerciseListSchema.optional(),
});

export type WorkoutPlanIdParams = z.infer<typeof WorkoutPlanIdParamsSchema>;
export type PostWorkoutPlanParams = z.infer<typeof PostWorkoutPlanParamsSchema>;
export type PatchWorkoutPlanParams = z.infer<typeof PatchWorkoutPlanParamsSchema>;

import { z } from 'zod';

export const PostWorkoutRecordParamsSchema = z.object({
    userId: z.string(),
    planId: z.string(),
    note: z.string().max(255).optional(),
    date: z.coerce.date(),
    exerciseList: z.array(z.object({
        exerciseId: z.coerce.number().int().positive(),
        sets: z.array(z.object({
            weight: z.number().positive(),
            reps: z.number().positive(),
        })),
    })),
});
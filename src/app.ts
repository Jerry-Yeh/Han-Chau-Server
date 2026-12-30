import express from 'express';
import cors from 'cors';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

import userRoutes from './routes/user.routes';
import exerciseRoutes from './routes/exercise.routes';
import workoutPlanRoutes from './routes/workoutPlan.routes';
import workoutRecordRoutes from './routes/workoutRecord.routes';
import { verifyToken } from './middlewares/auth';

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// health check
app.get('/', (_req, res) => {
  res.send('Han-Chau-Server is running 🚀');
});

app.use('/api/users', verifyToken, userRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/workout-plans', verifyToken, workoutPlanRoutes);
app.use('/api/workout-records', verifyToken, workoutRecordRoutes);

// error handler
app.use((err: any, _req: any, res: any, _next: any) => {
  if (err instanceof ZodError) {
    res.status(400).json({ message: err.issues[0].message });
    return;
  }
  // P2025: record required by findUniqueOrThrow / update / delete was not found.
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
    res.status(404).json({ message: 'Not found' });
    return;
  }
  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

export default app;

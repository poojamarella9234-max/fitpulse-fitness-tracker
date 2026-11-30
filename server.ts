import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import {
  readWorkouts,
  sortWorkoutsNewestFirst,
  validateWorkoutPayload,
  writeWorkouts,
} from './api/_workoutStore.ts';
import type { WorkoutRecord } from './api/_workoutStore.ts';

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '64kb' }));
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// GET /api/workouts - Fetch all saved workouts
app.get('/api/workouts', async (_req: Request, res: Response) => {
  try {
    const workouts = await readWorkouts();
    res.json({ workouts: sortWorkoutsNewestFirst(workouts) });
  } catch (error) {
    console.error('Failed to read workouts:', error);
    res.status(500).json({ error: 'Unable to load saved workouts.' });
  }
});

// POST /api/workouts - Add a new workout
app.post('/api/workouts', async (req: Request, res: Response) => {
  const validation = validateWorkoutPayload(req.body);
  if (!validation.valid || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const workouts = await readWorkouts();
    const newWorkout: WorkoutRecord = {
      id: crypto.randomUUID(),
      ...validation.data,
      createdAt: new Date().toISOString(),
    };
    workouts.push(newWorkout);
    await writeWorkouts(workouts);
    res.status(201).json({ workout: newWorkout });
  } catch (error) {
    console.error('Failed to save workout:', error);
    res.status(500).json({ error: 'Unable to save workout.' });
  }
});

// PUT /api/workouts/:id - Edit an existing workout
app.put('/api/workouts/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id || typeof id !== 'string' || id.length > 64) {
    res.status(400).json({ error: 'Invalid workout ID.' });
    return;
  }

  const validation = validateWorkoutPayload(req.body);
  if (!validation.valid || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const workouts = await readWorkouts();
    const index = workouts.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Workout not found.' });
      return;
    }

    const updated: WorkoutRecord = {
      ...workouts[index],
      ...validation.data,
    };
    workouts[index] = updated;
    await writeWorkouts(workouts);
    res.json({ workout: updated });
  } catch (error) {
    console.error('Failed to update workout:', error);
    res.status(500).json({ error: 'Unable to update workout.' });
  }
});

// DELETE /api/workouts/:id - Delete a workout
app.delete('/api/workouts/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id || typeof id !== 'string' || id.length > 64) {
    res.status(400).json({ error: 'Invalid workout ID.' });
    return;
  }

  try {
    const workouts = await readWorkouts();
    const filtered = workouts.filter((item) => item.id !== id);
    if (filtered.length === workouts.length) {
      res.status(404).json({ error: 'Workout not found.' });
      return;
    }

    await writeWorkouts(filtered);
    res.json({ deletedId: id });
  } catch (error) {
    console.error('Failed to delete workout:', error);
    res.status(500).json({ error: 'Unable to delete workout.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FitPulse server running on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start FitPulse server:', err);
    process.exit(1);
  });
}

export default app;

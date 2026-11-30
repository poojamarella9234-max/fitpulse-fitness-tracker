import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';

interface WorkoutRecord {
  id: string;
  workoutName: string;
  exerciseName: string;
  duration: number;
  calories: number;
  date: string;
  createdAt: string;
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'workouts.json');

// Verify path remains strictly inside DATA_DIR
if (!DATA_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid storage path configuration.');
}

function formatDateOffset(daysOffset: number): string {
  const target = new Date();
  target.setDate(target.getDate() + daysOffset);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCurrentWeekMondayOffset(): number {
  const today = new Date();
  const jsDay = today.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  return jsDay === 0 ? -6 : 1 - jsDay;
}

function createInitialWorkouts(): WorkoutRecord[] {
  const monOffset = getCurrentWeekMondayOffset();
  const now = new Date().toISOString();

  // Seed realistic workouts anchored within the current week and last week
  const entries: Omit<WorkoutRecord, 'id' | 'createdAt'>[] = [
    {
      workoutName: 'Morning Cardio Run',
      exerciseName: '5K Treadmill Run',
      duration: 35,
      calories: 360,
      date: formatDateOffset(monOffset),
    },
    {
      workoutName: 'Upper Body Strength',
      exerciseName: 'Bench Press & Rows',
      duration: 50,
      calories: 310,
      date: formatDateOffset(Math.min(0, monOffset + 1)),
    },
    {
      workoutName: 'Evening Core & Mobility',
      exerciseName: 'Planks & Kettlebell Swings',
      duration: 30,
      calories: 220,
      date: formatDateOffset(Math.min(0, monOffset + 2)),
    },
    {
      workoutName: 'HIIT Conditioning',
      exerciseName: 'Burpees & Jump Rope',
      duration: 40,
      calories: 440,
      date: formatDateOffset(0),
    },
    {
      workoutName: 'Weekend Trail Ride',
      exerciseName: 'Stationary Cycling',
      duration: 45,
      calories: 390,
      date: formatDateOffset(monOffset - 3),
    },
    {
      workoutName: 'Leg Day Power',
      exerciseName: 'Barbell Squats & Lunges',
      duration: 55,
      calories: 375,
      date: formatDateOffset(monOffset - 5),
    },
  ];

  // Deduplicate dates slightly only for display variety if today is Monday
  return entries.map((entry, idx) => ({
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date(Date.now() - idx * 3600_000).toISOString(),
  }));
}

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initial = createInitialWorkouts();
    await fs.writeFile(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

async function readWorkouts(): Promise<WorkoutRecord[]> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, 'utf-8');
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed as WorkoutRecord[];
}

async function writeWorkouts(workouts: WorkoutRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = path.resolve(DATA_DIR, `workouts.${crypto.randomUUID()}.tmp`);
  if (!tempFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temporary file path.');
  }
  await fs.writeFile(tempFile, JSON.stringify(workouts, null, 2), 'utf-8');
  await fs.rename(tempFile, DATA_FILE);
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
}

interface ValidationResult {
  valid: boolean;
  error?: string;
  data?: {
    workoutName: string;
    exerciseName: string;
    duration: number;
    calories: number;
    date: string;
  };
}

function validateWorkoutPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const record = body as Record<string, unknown>;
  const workoutName = typeof record.workoutName === 'string' ? record.workoutName.trim() : '';
  const exerciseName = typeof record.exerciseName === 'string' ? record.exerciseName.trim() : '';
  const duration = Number(record.duration);
  const calories = Number(record.calories);
  const date = typeof record.date === 'string' ? record.date.trim() : '';

  if (workoutName.length < 2 || workoutName.length > 80) {
    return { valid: false, error: 'Workout name must be between 2 and 80 characters.' };
  }
  if (exerciseName.length < 2 || exerciseName.length > 80) {
    return { valid: false, error: 'Exercise name must be between 2 and 80 characters.' };
  }
  if (!Number.isInteger(duration) || duration < 1 || duration > 600) {
    return { valid: false, error: 'Duration must be a whole number between 1 and 600 minutes.' };
  }
  if (!Number.isInteger(calories) || calories < 1 || calories > 10000) {
    return { valid: false, error: 'Estimated calories must be a whole number between 1 and 10,000.' };
  }
  if (!isValidCalendarDate(date)) {
    return { valid: false, error: 'Please select a valid workout date (YYYY-MM-DD).' };
  }

  return {
    valid: true,
    data: {
      workoutName,
      exerciseName,
      duration,
      calories,
      date,
    },
  };
}

function sortWorkoutsNewestFirst(workouts: WorkoutRecord[]): WorkoutRecord[] {
  return [...workouts].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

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

startServer().catch((err) => {
  console.error('Failed to start FitPulse server:', err);
  process.exit(1);
});

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import type { IncomingMessage } from 'node:http';
import os from 'node:os';
import path from 'node:path';

export interface WorkoutRecord {
  id: string;
  workoutName: string;
  exerciseName: string;
  duration: number;
  calories: number;
  date: string;
  createdAt: string;
}

export interface ApiRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string) => void;
}

const BUNDLED_DATA_FILE = path.resolve(process.cwd(), 'data', 'workouts.json');

function resolveStoragePaths(): { dir: string; file: string } {
  const isVercel = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
  const dir = isVercel
    ? path.resolve(os.tmpdir(), 'fitpulse-data')
    : path.resolve(process.cwd(), 'data');
  const file = path.resolve(dir, 'workouts.json');

  if (!file.startsWith(dir + path.sep)) {
    throw new Error('Invalid storage path configuration.');
  }
  return { dir, file };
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

export function createInitialWorkouts(): WorkoutRecord[] {
  const monOffset = getCurrentWeekMondayOffset();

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

  return entries.map((entry, idx) => ({
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date(Date.now() - idx * 3600_000).toISOString(),
  }));
}

async function ensureDataFile(): Promise<string> {
  const { dir, file } = resolveStoragePaths();
  await fs.mkdir(dir, { recursive: true });
  try {
    await fs.access(file);
    return file;
  } catch {
    // On serverless /tmp cold start, seed from bundled data/workouts.json if available
    if (file !== BUNDLED_DATA_FILE) {
      try {
        const bundledRaw = await fs.readFile(BUNDLED_DATA_FILE, 'utf-8');
        const parsed: unknown = JSON.parse(bundledRaw);
        if (Array.isArray(parsed)) {
          await fs.writeFile(file, JSON.stringify(parsed, null, 2), 'utf-8');
          return file;
        }
      } catch {
        // Fall through to default seed
      }
    }

    const initial = createInitialWorkouts();
    await fs.writeFile(file, JSON.stringify(initial, null, 2), 'utf-8');
    return file;
  }
}

export async function readWorkouts(): Promise<WorkoutRecord[]> {
  const file = await ensureDataFile();
  const raw = await fs.readFile(file, 'utf-8');
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    return [];
  }
  return parsed as WorkoutRecord[];
}

export async function writeWorkouts(workouts: WorkoutRecord[]): Promise<void> {
  const { dir, file } = resolveStoragePaths();
  await fs.mkdir(dir, { recursive: true });
  const tempFile = path.resolve(dir, `workouts.${crypto.randomUUID()}.tmp`);
  if (!tempFile.startsWith(dir + path.sep)) {
    throw new Error('Invalid temporary file path.');
  }
  await fs.writeFile(tempFile, JSON.stringify(workouts, null, 2), 'utf-8');
  await fs.rename(tempFile, file);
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

export interface ValidationResult {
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

export function validateWorkoutPayload(body: unknown): ValidationResult {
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

export function sortWorkoutsNewestFirst(workouts: WorkoutRecord[]): WorkoutRecord[] {
  return [...workouts].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function parseRequestBody(req: ApiRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return null;
      }
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    totalBytes += buf.length;
    if (totalBytes > 64 * 1024) {
      throw new Error('Payload too large.');
    }
    chunks.push(buf);
  }
  if (chunks.length === 0) {
    return null;
  }
  const raw = Buffer.concat(chunks).toString('utf-8');
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

import crypto from 'node:crypto';
import type { ApiRequest, ApiResponse, WorkoutRecord } from '../_workoutStore.js';
import {
  parseRequestBody,
  readWorkouts,
  sortWorkoutsNewestFirst,
  validateWorkoutPayload,
  writeWorkouts,
} from '../_workoutStore.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    try {
      const workouts = await readWorkouts();
      res.status(200).json({ workouts: sortWorkoutsNewestFirst(workouts) });
    } catch (error) {
      console.error('Failed to read workouts:', error);
      res.status(500).json({ error: 'Unable to load saved workouts.' });
    }
    return;
  }

  if (req.method === 'POST') {
    let body: unknown;
    try {
      body = await parseRequestBody(req);
    } catch {
      res.status(413).json({ error: 'Request payload is too large.' });
      return;
    }

    const validation = validateWorkoutPayload(body);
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
    return;
  }

  res.setHeader('Allow', 'GET, POST');
  res.status(405).json({ error: `Method ${req.method ?? 'UNKNOWN'} not allowed.` });
}

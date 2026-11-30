import type { ApiRequest, ApiResponse, WorkoutRecord } from '../_workoutStore.js';
import {
  parseRequestBody,
  readWorkouts,
  validateWorkoutPayload,
  writeWorkouts,
} from '../_workoutStore.js';

function extractWorkoutId(req: ApiRequest): string {
  const queryId = req.query?.id;
  if (typeof queryId === 'string' && queryId.trim()) {
    return queryId.trim();
  }
  if (Array.isArray(queryId) && typeof queryId[0] === 'string' && queryId[0].trim()) {
    return queryId[0].trim();
  }
  const urlPath = (req.url ?? '').split('?')[0];
  const segments = urlPath.split('/').filter(Boolean);
  return segments[segments.length - 1] ?? '';
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  const id = extractWorkoutId(req);
  if (!id || id.length > 64) {
    res.status(400).json({ error: 'Invalid workout ID.' });
    return;
  }

  if (req.method === 'PUT') {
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
      res.status(200).json({ workout: updated });
    } catch (error) {
      console.error('Failed to update workout:', error);
      res.status(500).json({ error: 'Unable to update workout.' });
    }
    return;
  }

  if (req.method === 'DELETE') {
    try {
      const workouts = await readWorkouts();
      const filtered = workouts.filter((item) => item.id !== id);
      if (filtered.length === workouts.length) {
        res.status(404).json({ error: 'Workout not found.' });
        return;
      }

      await writeWorkouts(filtered);
      res.status(200).json({ deletedId: id });
    } catch (error) {
      console.error('Failed to delete workout:', error);
      res.status(500).json({ error: 'Unable to delete workout.' });
    }
    return;
  }

  res.setHeader('Allow', 'PUT, DELETE');
  res.status(405).json({ error: `Method ${req.method ?? 'UNKNOWN'} not allowed.` });
}

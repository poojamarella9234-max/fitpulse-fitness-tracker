import type { Workout, WorkoutInput } from '../types/workout';

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchWorkouts(): Promise<Workout[]> {
  const response = await fetch('/api/workouts');
  const data = await parseJsonResponse<{ workouts: Workout[] }>(response);
  return data.workouts;
}

export async function createWorkout(payload: WorkoutInput): Promise<Workout> {
  const response = await fetch('/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ workout: Workout }>(response);
  return data.workout;
}

export async function updateWorkout(id: string, payload: WorkoutInput): Promise<Workout> {
  const response = await fetch(`/api/workouts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ workout: Workout }>(response);
  return data.workout;
}

export async function deleteWorkout(id: string): Promise<string> {
  const response = await fetch(`/api/workouts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const data = await parseJsonResponse<{ deletedId: string }>(response);
  return data.deletedId;
}

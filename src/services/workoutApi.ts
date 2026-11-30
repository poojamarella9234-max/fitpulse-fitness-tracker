import type { Workout, WorkoutInput } from '../types/workout';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  if (!data || typeof data !== 'object') {
    throw new Error('Unexpected response from workout API.');
  }
  return data as T;
}

export async function fetchWorkouts(): Promise<Workout[]> {
  const response = await fetch(apiUrl('/api/workouts'), {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });
  const data = await parseJsonResponse<{ workouts: Workout[] }>(response);
  return data.workouts;
}

export async function createWorkout(payload: WorkoutInput): Promise<Workout> {
  const response = await fetch(apiUrl('/api/workouts'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ workout: Workout }>(response);
  return data.workout;
}

export async function updateWorkout(id: string, payload: WorkoutInput): Promise<Workout> {
  const response = await fetch(apiUrl(`/api/workouts/${encodeURIComponent(id)}`), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ workout: Workout }>(response);
  return data.workout;
}

export async function deleteWorkout(id: string): Promise<string> {
  const response = await fetch(apiUrl(`/api/workouts/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  const data = await parseJsonResponse<{ deletedId: string }>(response);
  return data.deletedId;
}

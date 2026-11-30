export interface Workout {
  id: string;
  workoutName: string;
  exerciseName: string;
  duration: number;
  calories: number;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface WorkoutInput {
  workoutName: string;
  exerciseName: string;
  duration: number;
  calories: number;
  date: string;
}

export interface WeeklyDayPoint {
  date: string;
  dayLabel: string;
  fullDateLabel: string;
  duration: number;
  calories: number;
  workoutCount: number;
}

export type ActiveTab = 'dashboard' | 'add' | 'workouts' | 'progress';

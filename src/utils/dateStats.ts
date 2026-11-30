import type { WeeklyDayPoint, Workout } from '../types/workout';

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getWeekDates(weekOffset = 0): {
  days: { date: string; dayLabel: string; fullDateLabel: string }[];
  rangeLabel: string;
} {
  const today = new Date();
  const jsDay = today.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;

  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + diffToMonday + weekOffset * 7);

  const days: { date: string; dayLabel: string; fullDateLabel: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const current = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const y = current.getFullYear();
    const m = String(current.getMonth() + 1).padStart(2, '0');
    const d = String(current.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    const dayLabel = current.toLocaleDateString('en-US', { weekday: 'short' });
    const fullDateLabel = current.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    days.push({ date: dateStr, dayLabel, fullDateLabel });
  }

  const first = days[0];
  const last = days[6];
  const rangeLabel = `${first.fullDateLabel} – ${last.fullDateLabel}`;

  return { days, rangeLabel };
}

export function buildWeeklySummary(workouts: Workout[], weekOffset = 0): {
  points: WeeklyDayPoint[];
  rangeLabel: string;
  totalDuration: number;
  totalCalories: number;
  totalWorkouts: number;
  activeDays: number;
} {
  const { days, rangeLabel } = getWeekDates(weekOffset);
  const byDate = new Map<string, { duration: number; calories: number; workoutCount: number }>();

  for (const day of days) {
    byDate.set(day.date, { duration: 0, calories: 0, workoutCount: 0 });
  }

  for (const workout of workouts) {
    const bucket = byDate.get(workout.date);
    if (bucket) {
      bucket.duration += workout.duration;
      bucket.calories += workout.calories;
      bucket.workoutCount += 1;
    }
  }

  let totalDuration = 0;
  let totalCalories = 0;
  let totalWorkouts = 0;
  let activeDays = 0;

  const points: WeeklyDayPoint[] = days.map((day) => {
    const bucket = byDate.get(day.date) ?? { duration: 0, calories: 0, workoutCount: 0 };
    totalDuration += bucket.duration;
    totalCalories += bucket.calories;
    totalWorkouts += bucket.workoutCount;
    if (bucket.workoutCount > 0) {
      activeDays += 1;
    }
    return {
      date: day.date,
      dayLabel: day.dayLabel,
      fullDateLabel: day.fullDateLabel,
      duration: bucket.duration,
      calories: bucket.calories,
      workoutCount: bucket.workoutCount,
    };
  });

  return {
    points,
    rangeLabel,
    totalDuration,
    totalCalories,
    totalWorkouts,
    activeDays,
  };
}

export function calculateTotals(workouts: Workout[]): {
  totalWorkouts: number;
  totalDuration: number;
  totalCalories: number;
} {
  return workouts.reduce(
    (acc, item) => ({
      totalWorkouts: acc.totalWorkouts + 1,
      totalDuration: acc.totalDuration + item.duration,
      totalCalories: acc.totalCalories + item.calories,
    }),
    { totalWorkouts: 0, totalDuration: 0, totalCalories: 0 }
  );
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs}h` : `${hrs}h ${mins}m`;
}

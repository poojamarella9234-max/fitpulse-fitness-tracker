import { ArrowRight, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { ActiveTab, Workout } from '../types/workout';
import {
  buildWeeklySummary,
  calculateTotals,
  formatDisplayDate,
  formatDuration,
} from '../utils/dateStats';
import WeeklyBarChart from './WeeklyBarChart';

interface DashboardViewProps {
  workouts: Workout[];
  loading: boolean;
  weeklyGoalMinutes: number;
  onNavigate: (tab: ActiveTab) => void;
  onAddNew: () => void;
  onEditWorkout: (workout: Workout) => void;
  onDeleteWorkout: (id: string) => Promise<void>;
}

export default function DashboardView({
  workouts,
  loading,
  weeklyGoalMinutes,
  onNavigate,
  onAddNew,
  onEditWorkout,
  onDeleteWorkout,
}: DashboardViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const totals = calculateTotals(workouts);
  const weekly = buildWeeklySummary(workouts, 0);
  const goalPct =
    weeklyGoalMinutes > 0
      ? Math.min(100, Math.round((weekly.totalDuration / weeklyGoalMinutes) * 100))
      : 0;
  const recentWorkouts = workouts.slice(0, 5);

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteWorkout(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 rounded-xl bg-white border border-neutral-200 p-5 animate-pulse"
            >
              <div className="h-3 w-24 bg-neutral-200 rounded mb-4" />
              <div className="h-8 w-20 bg-neutral-200 rounded mb-2" />
              <div className="h-3 w-32 bg-neutral-100 rounded" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-80 rounded-xl bg-white border border-neutral-200 animate-pulse" />
          <div className="lg:col-span-5 h-80 rounded-xl bg-white border border-neutral-200 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0F0D] text-balance">
            Fitness Dashboard
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Track your saved workouts, total training time, calories burned, and this week&apos;s momentum.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Workout</span>
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <section aria-label="Overall workout metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Workouts */}
        <div className="rounded-xl bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold text-neutral-500">Total Workouts</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#0B0F0D] tabular-nums">
            {totals.totalWorkouts}
          </p>
          <p className="mt-2 text-xs text-neutral-500 tabular-nums">
            {weekly.totalWorkouts} logged this week
          </p>
        </div>

        {/* Card 2: Total Duration */}
        <div className="rounded-xl bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold text-neutral-500">Total Workout Duration</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#0B0F0D] tabular-nums">
            {totals.totalDuration.toLocaleString()} <span className="text-base font-medium text-neutral-500">min</span>
          </p>
          <p className="mt-2 text-xs text-neutral-500 tabular-nums">
            {formatDuration(totals.totalDuration)} cumulative time
          </p>
        </div>

        {/* Card 3: Estimated Calories */}
        <div className="rounded-xl bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold text-neutral-500">Estimated Calories Burned</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#0B0F0D] tabular-nums">
            {totals.totalCalories.toLocaleString()} <span className="text-base font-medium text-neutral-500">kcal</span>
          </p>
          <p className="mt-2 text-xs text-neutral-500 tabular-nums">
            {weekly.totalCalories.toLocaleString()} kcal this week
          </p>
        </div>

        {/* Card 4: Weekly Fitness Progress (High-Contrast Dark Athletic Card) */}
        <div className="rounded-xl bg-[#0B0F0D] text-white border border-neutral-800 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-neutral-300">Weekly Fitness Goal</p>
            <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
              {goalPct}%
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-white tabular-nums">
            {weekly.totalDuration} <span className="text-base font-normal text-neutral-400">/ {weeklyGoalMinutes} min</span>
          </p>
          <div
            role="progressbar"
            aria-valuenow={goalPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Weekly duration goal progress"
            className="mt-3 h-2 w-full rounded-full bg-neutral-800 overflow-hidden"
          >
            <div
              style={{ width: `${goalPct}%` }}
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            />
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Weekly Progress Chart */}
        <section className="lg:col-span-7 rounded-xl bg-white border border-neutral-200 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-neutral-100">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B0F0D]">
                  Weekly Fitness Progress
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                  {weekly.rangeLabel} · {weekly.activeDays} of 7 days active
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
              >
                <span>Weekly Breakdown</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <WeeklyBarChart points={weekly.points} heightClass="h-56" />
          </div>
        </section>

        {/* Right: Recent Workouts */}
        <section className="lg:col-span-5 rounded-xl bg-white border border-neutral-200 p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-neutral-100">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B0F0D]">
                Recent Workouts
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Latest logged sessions
              </p>
            </div>

            {workouts.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('workouts')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {recentWorkouts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4">
              <p className="font-display text-base font-semibold text-[#0B0F0D]">
                No workouts logged yet
              </p>
              <p className="mt-1 text-sm text-neutral-500 max-w-xs">
                Record your first workout to populate your dashboard statistics and weekly progress chart.
              </p>
              <button
                type="button"
                onClick={onAddNew}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Log First Workout</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100 flex-1">
              {recentWorkouts.map((workout) => {
                const isConfirming = confirmDeleteId === workout.id;
                const isDeleting = deletingId === workout.id;

                return (
                  <li key={workout.id} className="py-3.5 first:pt-4 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B0F0D] truncate">
                          {workout.workoutName}
                        </p>
                        <p className="mt-1 text-xs text-neutral-500 tabular-nums">
                          <span>{workout.exerciseName}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-medium text-neutral-700">{workout.duration} min</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-medium text-emerald-700">{workout.calories} kcal</span>
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-neutral-400 tabular-nums">
                          {formatDisplayDate(workout.date)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleConfirmDelete(workout.id)}
                              aria-label={`Confirm delete ${workout.workoutName}`}
                              className="p-1.5 rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              aria-label="Cancel delete"
                              className="p-1.5 rounded-md bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditWorkout(workout)}
                              aria-label={`Edit ${workout.workoutName}`}
                              className="p-1.5 rounded-md text-neutral-500 hover:text-[#0B0F0D] hover:bg-neutral-100 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(workout.id)}
                              aria-label={`Delete ${workout.workoutName}`}
                              className="p-1.5 rounded-md text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

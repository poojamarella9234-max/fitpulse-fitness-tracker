import { useState } from 'react';
import type { Workout } from '../types/workout';
import { buildWeeklySummary, formatDuration } from '../utils/dateStats';
import WeeklyBarChart from './WeeklyBarChart';

interface WeeklyProgressViewProps {
  workouts: Workout[];
  weeklyGoalMinutes: number;
  onChangeGoalMinutes: (minutes: number) => void;
}

const GOAL_OPTIONS = [120, 150, 210, 300];

export default function WeeklyProgressView({
  workouts,
  weeklyGoalMinutes,
  onChangeGoalMinutes,
}: WeeklyProgressViewProps) {
  const [weekOffset, setWeekOffset] = useState<number>(0);

  const summary = buildWeeklySummary(workouts, weekOffset);
  const goalPct =
    weeklyGoalMinutes > 0
      ? Math.min(100, Math.round((summary.totalDuration / weeklyGoalMinutes) * 100))
      : 0;
  const avgDurationPerSession =
    summary.totalWorkouts > 0
      ? Math.round(summary.totalDuration / summary.totalWorkouts)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header + Week Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0F0D]">
            Weekly Progress
          </h1>
          <p className="mt-1 text-sm text-neutral-600 tabular-nums">
            {summary.rangeLabel} · Monday through Sunday training breakdown
          </p>
        </div>

        <div
          role="group"
          aria-label="Select week"
          className="inline-flex items-center p-1 bg-white rounded-lg border border-neutral-200 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setWeekOffset(-1)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              weekOffset === -1
                ? 'bg-[#0B0F0D] text-white'
                : 'text-neutral-600 hover:text-[#0B0F0D]'
            }`}
          >
            Last Week
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              weekOffset === 0
                ? 'bg-[#0B0F0D] text-white'
                : 'text-neutral-600 hover:text-[#0B0F0D]'
            }`}
          >
            This Week
          </button>
        </div>
      </div>

      {/* Weekly Statistics Cards */}
      <section aria-label="Weekly statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold text-neutral-500">Weekly Duration</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#0B0F0D] tabular-nums">
            {summary.totalDuration} <span className="text-base font-medium text-neutral-500">min</span>
          </p>
          <p className="mt-2 text-xs text-neutral-500 tabular-nums">
            {formatDuration(summary.totalDuration)} total
          </p>
        </div>

        <div className="rounded-xl bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold text-neutral-500">Estimated Calories Burned</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {summary.totalCalories.toLocaleString()} <span className="text-base font-medium text-neutral-500">kcal</span>
          </p>
          <p className="mt-2 text-xs text-neutral-500 tabular-nums">
            {summary.totalWorkouts} {summary.totalWorkouts === 1 ? 'session' : 'sessions'} logged
          </p>
        </div>

        <div className="rounded-xl bg-white border border-neutral-200 p-5">
          <p className="text-xs font-semibold text-neutral-500">Avg. Session Length</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#0B0F0D] tabular-nums">
            {avgDurationPerSession} <span className="text-base font-medium text-neutral-500">min</span>
          </p>
          <p className="mt-2 text-xs text-neutral-500 tabular-nums">
            {summary.activeDays} of 7 active days
          </p>
        </div>

        <div className="rounded-xl bg-[#0B0F0D] text-white border border-neutral-800 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-neutral-300">Goal Completion</p>
            <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
              {goalPct}%
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums">
            {summary.totalDuration} <span className="text-base font-normal text-neutral-400">/ {weeklyGoalMinutes} min</span>
          </p>
          <div
            role="progressbar"
            aria-valuenow={goalPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Weekly duration target"
            className="mt-3 h-2 w-full rounded-full bg-neutral-800 overflow-hidden"
          >
            <div
              style={{ width: `${goalPct}%` }}
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            />
          </div>
        </div>
      </section>

      {/* Weekly Target Selector + Chart */}
      <section className="rounded-xl bg-white border border-neutral-200 p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B0F0D]">
              Weekly Activity Chart
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Compare your daily duration and calories burned across the week
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-neutral-500">Weekly Goal:</span>
            <div className="inline-flex items-center gap-1">
              {GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => onChangeGoalMinutes(goal)}
                  className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border transition-colors ${
                    weeklyGoalMinutes === goal
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  {goal}m
                </button>
              ))}
            </div>
          </div>
        </div>

        <WeeklyBarChart points={summary.points} heightClass="h-64" />
      </section>

      {/* Day-by-Day Table */}
      <section className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100">
          <h2 className="font-display text-base font-bold text-[#0B0F0D]">
            Day-by-Day Summary
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                <th className="py-3 px-5">Day</th>
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-5 text-right">Workouts</th>
                <th className="py-3 px-5 text-right">Duration</th>
                <th className="py-3 px-5 text-right">Calories</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-sm">
              {summary.points.map((day) => (
                <tr key={day.date} className="hover:bg-neutral-50/70">
                  <td className="py-3 px-5 font-semibold text-[#0B0F0D]">{day.dayLabel}</td>
                  <td className="py-3 px-5 font-mono text-xs text-neutral-500 tabular-nums">
                    {day.fullDateLabel}
                  </td>
                  <td className="py-3 px-5 text-right font-mono tabular-nums text-neutral-700">
                    {day.workoutCount}
                  </td>
                  <td className="py-3 px-5 text-right font-mono tabular-nums text-[#0B0F0D]">
                    {day.duration} min
                  </td>
                  <td className="py-3 px-5 text-right font-mono tabular-nums font-medium text-emerald-700">
                    {day.calories} kcal
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

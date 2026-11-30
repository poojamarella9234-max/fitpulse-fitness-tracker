import { useState } from 'react';
import type { WeeklyDayPoint } from '../types/workout';
import { getTodayDateString } from '../utils/dateStats';

interface WeeklyBarChartProps {
  points: WeeklyDayPoint[];
  heightClass?: string;
}

type MetricMode = 'duration' | 'calories';

export default function WeeklyBarChart({
  points,
  heightClass = 'h-56',
}: WeeklyBarChartProps) {
  const [metric, setMetric] = useState<MetricMode>('duration');
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const todayStr = getTodayDateString();

  const values = points.map((p) => (metric === 'duration' ? p.duration : p.calories));
  const maxRaw = Math.max(...values, 0);
  const scaleMax =
    metric === 'duration'
      ? Math.max(60, Math.ceil(maxRaw / 20) * 20)
      : Math.max(500, Math.ceil(maxRaw / 100) * 100);

  const unit = metric === 'duration' ? 'min' : 'kcal';
  const yTicks = [scaleMax, Math.round(scaleMax / 2), 0];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            Daily {metric === 'duration' ? 'Workout Duration' : 'Calories Burned'} (Mon–Sun)
          </p>
        </div>

        {/* Interactive Metric Toggle */}
        <div
          role="group"
          aria-label="Chart metric selector"
          className="inline-flex items-center p-1 bg-neutral-100 rounded-lg border border-neutral-200"
        >
          <button
            type="button"
            onClick={() => setMetric('duration')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              metric === 'duration'
                ? 'bg-[#0B0F0D] text-white'
                : 'text-neutral-600 hover:text-[#0B0F0D]'
            }`}
          >
            Duration (min)
          </button>
          <button
            type="button"
            onClick={() => setMetric('calories')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              metric === 'calories'
                ? 'bg-[#0B0F0D] text-white'
                : 'text-neutral-600 hover:text-[#0B0F0D]'
            }`}
          >
            Calories (kcal)
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div className="relative flex gap-3">
        {/* Y-Axis Labels */}
        <div
          className={`flex flex-col justify-between text-right pr-1 font-mono text-[11px] text-neutral-400 tabular-nums select-none ${heightClass} pb-7`}
        >
          {yTicks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        {/* Bars + Gridlines */}
        <div className="relative flex-1">
          <div className={`relative ${heightClass} pb-7 flex items-end gap-2 sm:gap-4`}>
            {/* Subtle horizontal guide lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between"
            >
              <div className="border-t border-dashed border-neutral-200" />
              <div className="border-t border-dashed border-neutral-200" />
              <div className="border-t border-neutral-200" />
            </div>

            {points.map((point) => {
              const value = metric === 'duration' ? point.duration : point.calories;
              const pct = scaleMax > 0 ? Math.min(100, Math.round((value / scaleMax) * 100)) : 0;
              const isToday = point.date === todayStr;
              const isHovered = hoveredDate === point.date;

              return (
                <div
                  key={point.date}
                  onMouseEnter={() => setHoveredDate(point.date)}
                  onMouseLeave={() => setHoveredDate(null)}
                  className="relative z-10 flex-1 h-full flex flex-col justify-end items-center group"
                >
                  {/* Tooltip on Hover */}
                  {isHovered && (
                    <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 px-2.5 py-1 rounded bg-[#0B0F0D] text-white text-[11px] font-mono tabular-nums whitespace-nowrap pointer-events-none shadow-sm">
                      {value} {unit}
                    </div>
                  )}

                  {/* Value above bar when non-zero */}
                  <span
                    className={`mb-1.5 font-mono text-[11px] tabular-nums transition-opacity ${
                      value > 0
                        ? 'text-neutral-700 font-medium opacity-100'
                        : 'text-neutral-300 opacity-0 sm:opacity-100'
                    }`}
                  >
                    {value > 0 ? value : '0'}
                  </span>

                  {/* Bar Track & Fill */}
                  <div className="w-full max-w-[44px] flex-1 flex items-end">
                    <div
                      style={{ height: value > 0 ? `${Math.max(pct, 6)}%` : '3px' }}
                      className={`w-full rounded-t-md transition-all duration-200 ${
                        value === 0
                          ? 'bg-neutral-200'
                          : isToday
                            ? 'bg-emerald-600 group-hover:bg-emerald-500'
                            : 'bg-[#0B0F0D] group-hover:bg-emerald-600'
                      }`}
                    />
                  </div>

                  {/* X-Axis Day Label */}
                  <div className="mt-2 text-center leading-tight">
                    <span
                      className={`block text-xs font-medium ${
                        isToday ? 'text-emerald-700 font-semibold' : 'text-neutral-600'
                      }`}
                    >
                      {point.dayLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#0B0F0D]" aria-hidden="true" />
            Completed Day
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
            Today
          </span>
        </div>
        <span className="font-mono tabular-nums text-neutral-500">
          Scale max: {scaleMax} {unit}
        </span>
      </div>
    </div>
  );
}

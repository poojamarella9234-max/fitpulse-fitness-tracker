import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Workout } from '../types/workout';
import { formatDisplayDate } from '../utils/dateStats';

interface WorkoutListViewProps {
  workouts: Workout[];
  loading: boolean;
  onAddNew: () => void;
  onEditWorkout: (workout: Workout) => void;
  onDeleteWorkout: (id: string) => Promise<void>;
}

type SortOption = 'date-desc' | 'date-asc' | 'calories-desc' | 'duration-desc';

export default function WorkoutListView({
  workouts,
  loading,
  onAddNew,
  onEditWorkout,
  onDeleteWorkout,
}: WorkoutListViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredWorkouts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? workouts.filter(
          (w) =>
            w.workoutName.toLowerCase().includes(query) ||
            w.exerciseName.toLowerCase().includes(query) ||
            w.date.includes(query)
        )
      : workouts;

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return a.date.localeCompare(b.date);
        case 'calories-desc':
          return b.calories - a.calories;
        case 'duration-desc':
          return b.duration - a.duration;
        case 'date-desc':
        default:
          return b.date.localeCompare(a.date);
      }
    });
  }, [workouts, searchQuery, sortBy]);

  const filteredDuration = filteredWorkouts.reduce((sum, w) => sum + w.duration, 0);
  const filteredCalories = filteredWorkouts.reduce((sum, w) => sum + w.calories, 0);

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteWorkout(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0F0D]">
            Saved Workouts
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Browse, search, edit, or delete any of your recorded workout sessions.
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

      {/* Filter & Sort Toolbar */}
      <div className="rounded-xl bg-white border border-neutral-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by workout or exercise..."
            aria-label="Search workouts"
            className="w-full rounded-lg border border-neutral-300 pl-10 pr-3.5 py-2 text-sm text-[#0B0F0D] placeholder:text-neutral-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <label htmlFor="sortWorkouts" className="text-xs font-semibold text-neutral-500">
            Sort by
          </label>
          <select
            id="sortWorkouts"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-[#0B0F0D] focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          >
            <option value="date-desc">Newest Date</option>
            <option value="date-asc">Oldest Date</option>
            <option value="calories-desc">Highest Calories</option>
            <option value="duration-desc">Longest Duration</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="rounded-xl bg-white border border-neutral-200 p-6 space-y-3 animate-pulse">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="h-11 bg-neutral-100 rounded-lg" />
          ))}
        </div>
      ) : filteredWorkouts.length === 0 ? (
        <div className="rounded-xl bg-white border border-neutral-200 p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#0B0F0D]">
            {workouts.length === 0 ? 'No workouts saved yet' : 'No matching workouts found'}
          </p>
          <p className="mt-1 text-sm text-neutral-500 max-w-md mx-auto">
            {workouts.length === 0
              ? 'Start by logging your first workout session to see it listed here.'
              : 'Try adjusting your search query or clearing the filter.'}
          </p>
          {workouts.length === 0 ? (
            <button
              type="button"
              onClick={onAddNew}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Log First Workout</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-5 px-4 py-2 text-sm font-medium text-[#0B0F0D] bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-white border border-neutral-200 overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                  <th className="py-3.5 px-5">Workout Name</th>
                  <th className="py-3.5 px-5">Exercise</th>
                  <th className="py-3.5 px-5 text-right">Duration</th>
                  <th className="py-3.5 px-5 text-right">Calories</th>
                  <th className="py-3.5 px-5 text-right">Date</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {filteredWorkouts.map((workout) => {
                  const isConfirming = confirmDeleteId === workout.id;
                  const isDeleting = deletingId === workout.id;

                  return (
                    <tr
                      key={workout.id}
                      className="hover:bg-neutral-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-semibold text-[#0B0F0D]">
                        {workout.workoutName}
                      </td>
                      <td className="py-3.5 px-5 text-neutral-600">
                        {workout.exerciseName}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#0B0F0D]">
                        {workout.duration} min
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums font-medium text-emerald-700">
                        {workout.calories} kcal
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono text-xs tabular-nums text-neutral-500 whitespace-nowrap">
                        {formatDisplayDate(workout.date)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleConfirmDelete(workout.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Confirm</span>
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Cancel</span>
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onEditWorkout(workout)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:text-[#0B0F0D] bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(workout.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <ul className="md:hidden divide-y divide-neutral-100">
            {filteredWorkouts.map((workout) => {
              const isConfirming = confirmDeleteId === workout.id;
              const isDeleting = deletingId === workout.id;

              return (
                <li key={workout.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#0B0F0D]">
                        {workout.workoutName}
                      </p>
                      <p className="text-xs text-neutral-600 mt-0.5">
                        {workout.exerciseName}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-neutral-500 tabular-nums shrink-0">
                      {formatDisplayDate(workout.date)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <p className="text-xs font-mono tabular-nums text-neutral-700">
                      <span>{workout.duration} min</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-semibold text-emerald-700">
                        {workout.calories} kcal
                      </span>
                    </p>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleConfirmDelete(workout.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-md"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 text-xs font-medium text-neutral-700 bg-neutral-100 rounded-md"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditWorkout(workout)}
                          className="px-2.5 py-1.5 text-xs font-medium text-neutral-700 bg-neutral-100 rounded-md"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(workout.id)}
                          className="px-2.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-md"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Summary Footer */}
          <div className="bg-neutral-50 border-t border-neutral-200 px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 tabular-nums">
            <span>
              Showing <strong className="text-[#0B0F0D]">{filteredWorkouts.length}</strong>{' '}
              {filteredWorkouts.length === 1 ? 'workout' : 'workouts'}
            </span>
            <span className="font-mono">
              Total: {filteredDuration.toLocaleString()} min · {filteredCalories.toLocaleString()} kcal
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

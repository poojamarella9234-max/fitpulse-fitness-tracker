import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Workout, WorkoutInput } from '../types/workout';
import { getTodayDateString } from '../utils/dateStats';

interface WorkoutFormProps {
  editingWorkout: Workout | null;
  onSubmit: (payload: WorkoutInput, editingId?: string) => Promise<void>;
  onCancel: () => void;
}

interface FormErrors {
  workoutName?: string;
  exerciseName?: string;
  duration?: string;
  calories?: string;
  date?: string;
}

const QUICK_PRESETS: Omit<WorkoutInput, 'date'>[] = [
  {
    workoutName: 'Morning Cardio Run',
    exerciseName: '5K Treadmill Run',
    duration: 30,
    calories: 310,
  },
  {
    workoutName: 'Upper Body Strength',
    exerciseName: 'Push-ups & Dumbbell Press',
    duration: 45,
    calories: 280,
  },
  {
    workoutName: 'HIIT Conditioning',
    exerciseName: 'Burpees & Jump Rope',
    duration: 25,
    calories: 340,
  },
  {
    workoutName: 'Endurance Cycling',
    exerciseName: 'Stationary Bike',
    duration: 40,
    calories: 360,
  },
];

export default function WorkoutForm({
  editingWorkout,
  onSubmit,
  onCancel,
}: WorkoutFormProps) {
  const [workoutName, setWorkoutName] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingWorkout) {
      setWorkoutName(editingWorkout.workoutName);
      setExerciseName(editingWorkout.exerciseName);
      setDuration(String(editingWorkout.duration));
      setCalories(String(editingWorkout.calories));
      setDate(editingWorkout.date);
    } else {
      setWorkoutName('');
      setExerciseName('');
      setDuration('');
      setCalories('');
      setDate(getTodayDateString());
    }
    setErrors({});
    setSubmitError(null);
  }, [editingWorkout]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = workoutName.trim();
    const trimmedExercise = exerciseName.trim();
    const durNum = Number(duration);
    const calNum = Number(calories);

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      nextErrors.workoutName = 'Enter a workout name between 2 and 80 characters.';
    }
    if (trimmedExercise.length < 2 || trimmedExercise.length > 80) {
      nextErrors.exerciseName = 'Enter an exercise name between 2 and 80 characters.';
    }
    if (!duration || !Number.isInteger(durNum) || durNum < 1 || durNum > 600) {
      nextErrors.duration = 'Duration must be a whole number between 1 and 600 minutes.';
    }
    if (!calories || !Number.isInteger(calNum) || calNum < 1 || calNum > 10000) {
      nextErrors.calories = 'Calories must be a whole number between 1 and 10,000 kcal.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      nextErrors.date = 'Select a valid workout date.';
    }

    return nextErrors;
  };

  const handleApplyPreset = (preset: Omit<WorkoutInput, 'date'>) => {
    setWorkoutName(preset.workoutName);
    setExerciseName(preset.exerciseName);
    setDuration(String(preset.duration));
    setCalories(String(preset.calories));
    setErrors({});
    setSubmitError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(
        {
          workoutName: workoutName.trim(),
          exerciseName: exerciseName.trim(),
          duration: Number(duration),
          calories: Number(calories),
          date,
        },
        editingWorkout?.id
      );
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save workout.');
    } finally {
      setSubmitting(false);
    }
  };

  const isEditing = Boolean(editingWorkout);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0F0D]">
          {isEditing ? 'Edit Workout' : 'Add Workout'}
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {isEditing
            ? 'Update the workout details below and save your changes.'
            : 'Enter your workout session details to update your dashboard and weekly progress.'}
        </p>
      </div>

      {/* Quick Presets (only in Add mode) */}
      {!isEditing && (
        <div className="rounded-xl bg-white border border-neutral-200 p-4 sm:p-5">
          <p className="text-xs font-semibold text-neutral-500 mb-3">
            Quick Fill Templates
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.workoutName}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="px-3 py-2 text-xs font-medium text-[#0B0F0D] bg-neutral-50 hover:bg-emerald-50 hover:text-emerald-800 border border-neutral-200 hover:border-emerald-300 rounded-lg transition-colors whitespace-nowrap"
              >
                {preset.workoutName} · {preset.duration}m · {preset.calories} kcal
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Form Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl bg-white border border-neutral-200 p-5 sm:p-7 space-y-5"
      >
        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Workout Name */}
          <div className="sm:col-span-2">
            <label
              htmlFor="workoutName"
              className="block text-sm font-semibold text-[#0B0F0D] mb-1.5"
            >
              Workout Name
            </label>
            <input
              id="workoutName"
              name="workoutName"
              type="text"
              placeholder="e.g., Morning Cardio Session"
              value={workoutName}
              onChange={(e) => {
                setWorkoutName(e.target.value);
                if (errors.workoutName) setErrors((prev) => ({ ...prev, workoutName: undefined }));
              }}
              aria-invalid={Boolean(errors.workoutName)}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0B0F0D] placeholder:text-neutral-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.workoutName
                  ? 'border-red-400 focus:ring-red-200'
                  : 'border-neutral-300 focus:border-emerald-600 focus:ring-emerald-100'
              }`}
            />
            {errors.workoutName && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.workoutName}</p>
            )}
          </div>

          {/* Exercise Name */}
          <div className="sm:col-span-2">
            <label
              htmlFor="exerciseName"
              className="block text-sm font-semibold text-[#0B0F0D] mb-1.5"
            >
              Exercise Name
            </label>
            <input
              id="exerciseName"
              name="exerciseName"
              type="text"
              placeholder="e.g., Treadmill Running, Squats, Cycling"
              value={exerciseName}
              onChange={(e) => {
                setExerciseName(e.target.value);
                if (errors.exerciseName) setErrors((prev) => ({ ...prev, exerciseName: undefined }));
              }}
              aria-invalid={Boolean(errors.exerciseName)}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0B0F0D] placeholder:text-neutral-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.exerciseName
                  ? 'border-red-400 focus:ring-red-200'
                  : 'border-neutral-300 focus:border-emerald-600 focus:ring-emerald-100'
              }`}
            />
            {errors.exerciseName && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.exerciseName}</p>
            )}
          </div>

          {/* Duration */}
          <div>
            <label
              htmlFor="duration"
              className="block text-sm font-semibold text-[#0B0F0D] mb-1.5"
            >
              Duration (minutes)
            </label>
            <input
              id="duration"
              name="duration"
              type="number"
              min={1}
              max={600}
              step={1}
              placeholder="e.g., 45"
              value={duration}
              onChange={(e) => {
                setDuration(e.target.value);
                if (errors.duration) setErrors((prev) => ({ ...prev, duration: undefined }));
              }}
              aria-invalid={Boolean(errors.duration)}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B0F0D] placeholder:text-neutral-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.duration
                  ? 'border-red-400 focus:ring-red-200'
                  : 'border-neutral-300 focus:border-emerald-600 focus:ring-emerald-100'
              }`}
            />
            {errors.duration && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.duration}</p>
            )}
          </div>

          {/* Estimated Calories */}
          <div>
            <label
              htmlFor="calories"
              className="block text-sm font-semibold text-[#0B0F0D] mb-1.5"
            >
              Estimated Calories Burned (kcal)
            </label>
            <input
              id="calories"
              name="calories"
              type="number"
              min={1}
              max={10000}
              step={1}
              placeholder="e.g., 350"
              value={calories}
              onChange={(e) => {
                setCalories(e.target.value);
                if (errors.calories) setErrors((prev) => ({ ...prev, calories: undefined }));
              }}
              aria-invalid={Boolean(errors.calories)}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B0F0D] placeholder:text-neutral-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.calories
                  ? 'border-red-400 focus:ring-red-200'
                  : 'border-neutral-300 focus:border-emerald-600 focus:ring-emerald-100'
              }`}
            />
            {errors.calories && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.calories}</p>
            )}
          </div>

          {/* Workout Date */}
          <div className="sm:col-span-2">
            <label
              htmlFor="workoutDate"
              className="block text-sm font-semibold text-[#0B0F0D] mb-1.5"
            >
              Workout Date
            </label>
            <input
              id="workoutDate"
              name="date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              aria-invalid={Boolean(errors.date)}
              className={`w-full sm:w-64 rounded-lg border px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B0F0D] focus:outline-none focus:ring-2 transition-colors ${
                errors.date
                  ? 'border-red-400 focus:ring-red-200'
                  : 'border-neutral-300 focus:border-emerald-600 focus:ring-emerald-100'
              }`}
            />
            {errors.date && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{errors.date}</p>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2.5 text-sm font-medium text-neutral-700 bg-white hover:bg-neutral-100 border border-neutral-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {submitting
              ? isEditing
                ? 'Updating...'
                : 'Saving...'
              : isEditing
                ? 'Update Workout'
                : 'Save Workout'}
          </button>
        </div>
      </form>
    </div>
  );
}

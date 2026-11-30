import { CheckCircle2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import DashboardView from './components/DashboardView';
import Navbar from './components/Navbar';
import WeeklyProgressView from './components/WeeklyProgressView';
import WorkoutForm from './components/WorkoutForm';
import WorkoutListView from './components/WorkoutListView';
import {
  createWorkout,
  deleteWorkout,
  fetchWorkouts,
  updateWorkout,
} from './services/workoutApi';
import type { ActiveTab, Workout, WorkoutInput } from './types/workout';

const GOAL_STORAGE_KEY = 'fitpulse_weekly_goal_minutes';

function getInitialGoalMinutes(): number {
  try {
    const saved = window.localStorage.getItem(GOAL_STORAGE_KEY);
    const parsed = saved ? Number(saved) : NaN;
    if (Number.isInteger(parsed) && parsed >= 30 && parsed <= 1000) {
      return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return 150;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [weeklyGoalMinutes, setWeeklyGoalMinutes] = useState<number>(getInitialGoalMinutes);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAllWorkouts = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchWorkouts();
      setWorkouts(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load workouts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllWorkouts();
  }, [loadAllWorkouts]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleChangeGoalMinutes = (minutes: number) => {
    setWeeklyGoalMinutes(minutes);
    try {
      window.localStorage.setItem(GOAL_STORAGE_KEY, String(minutes));
    } catch {
      // Ignore storage access errors
    }
  };

  const handleNavigate = (tab: ActiveTab) => {
    if (tab !== 'add') {
      setEditingWorkout(null);
    }
    setActiveTab(tab);
  };

  const handleStartNewWorkout = () => {
    setEditingWorkout(null);
    setActiveTab('add');
  };

  const handleEditWorkout = (workout: Workout) => {
    setEditingWorkout(workout);
    setActiveTab('add');
  };

  const handleSaveWorkout = async (payload: WorkoutInput, editingId?: string) => {
    if (editingId) {
      await updateWorkout(editingId, payload);
      await loadAllWorkouts();
      setEditingWorkout(null);
      setActiveTab('workouts');
      setNotice('Workout updated successfully.');
    } else {
      await createWorkout(payload);
      await loadAllWorkouts();
      setActiveTab('dashboard');
      setNotice('New workout added.');
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    await deleteWorkout(id);
    setWorkouts((prev) => prev.filter((item) => item.id !== id));
    setNotice('Workout deleted.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#0B0F0D]">
      <Navbar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onStartNewWorkout={handleStartNewWorkout}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Inline Feedback Notice */}
        {notice && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-[#0B0F0D] text-white px-4 py-3 text-sm"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="p-1 text-neutral-400 hover:text-white rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* API Load Error */}
        {loadError && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={loadAllWorkouts}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            workouts={workouts}
            loading={loading}
            weeklyGoalMinutes={weeklyGoalMinutes}
            onNavigate={handleNavigate}
            onAddNew={handleStartNewWorkout}
            onEditWorkout={handleEditWorkout}
            onDeleteWorkout={handleDeleteWorkout}
          />
        )}

        {activeTab === 'add' && (
          <WorkoutForm
            editingWorkout={editingWorkout}
            onSubmit={handleSaveWorkout}
            onCancel={() => {
              setEditingWorkout(null);
              setActiveTab(editingWorkout ? 'workouts' : 'dashboard');
            }}
          />
        )}

        {activeTab === 'workouts' && (
          <WorkoutListView
            workouts={workouts}
            loading={loading}
            onAddNew={handleStartNewWorkout}
            onEditWorkout={handleEditWorkout}
            onDeleteWorkout={handleDeleteWorkout}
          />
        )}

        {activeTab === 'progress' && (
          <WeeklyProgressView
            workouts={workouts}
            weeklyGoalMinutes={weeklyGoalMinutes}
            onChangeGoalMinutes={handleChangeGoalMinutes}
          />
        )}
      </main>

      <footer className="border-t border-neutral-200 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
          <span>FitPulse · Fitness &amp; Workout Tracker</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="hover:text-[#0B0F0D] transition-colors"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('workouts')}
              className="hover:text-[#0B0F0D] transition-colors"
            >
              Workouts
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('progress')}
              className="hover:text-[#0B0F0D] transition-colors"
            >
              Weekly Progress
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useLiveQuery } from 'dexie-react-hooks';
import { BarChart3, Dumbbell, History } from 'lucide-react';
import { useState } from 'react';
import { ActiveWorkoutView } from '../components/gym/ActiveWorkoutView';
import { GymStatsView } from '../components/gym/GymStatsView';
import { WorkoutHistoryView } from '../components/gym/WorkoutHistoryView';
import { SectionHeader } from '../components/ui/SectionHeader';
import {
  completeWorkout,
  createWorkout,
  deleteWorkout,
  listWorkouts,
  updateWorkout,
} from '../db/gymRepository';
import type { GymWorkoutRecord } from '../types/gym';

type GymTab = 'workout' | 'history' | 'stats';

export function GymSection() {
  const [activeTab, setActiveTab] = useState<GymTab>('workout');
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const workouts = useLiveQuery(() => listWorkouts(), [], [] as GymWorkoutRecord[]);

  const activeWorkout =
    (editingWorkoutId
      ? workouts.find((w) => w.id === editingWorkoutId)
      : undefined) ??
    workouts.find((w) => w.status === 'in_progress') ??
    null;

  const showBanner = (message: string) => {
    setBannerMessage(message);
    window.setTimeout(() => {
      setBannerMessage((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const handleStartWorkout = async (date: string, title: string) => {
    const created = await createWorkout(date, title);
    setEditingWorkoutId(created.id);
    setActiveTab('workout');
  };

  const handleUpdateWorkout = async (workout: GymWorkoutRecord) => {
    await updateWorkout(workout);
  };

  const handleSaveWorkout = async (workout: GymWorkoutRecord) => {
    await updateWorkout(workout);
    await completeWorkout(workout.id);
    setEditingWorkoutId(null);
    showBanner(`Saved "${workout.title}".`);
    setActiveTab('history');
  };

  const handleDeleteWorkout = async (id: string) => {
    await deleteWorkout(id);
    if (editingWorkoutId === id) {
      setEditingWorkoutId(null);
    }
  };

  const handleEditFromHistory = (workout: GymWorkoutRecord) => {
    setEditingWorkoutId(workout.id);
    setActiveTab('workout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="animate-section-enter space-y-5">
      <SectionHeader
        title="Gym"
        description="Log workouts, sets, reps, and track strength progression."
        icon={Dumbbell}
        badge="Workout Tracker"
      />

      {/* Sub-navigation tabs */}
      <div
        role="tablist"
        aria-label="Gym views"
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'workout'}
          onClick={() => setActiveTab('workout')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'workout'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <Dumbbell className="h-3.5 w-3.5" />
          <span>Workout</span>
          {activeWorkout && (
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'history'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          <span>History ({workouts.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'stats'}
          onClick={() => setActiveTab('stats')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'stats'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          <span>Progress</span>
        </button>
      </div>

      {bannerMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300"
        >
          {bannerMessage}
        </div>
      )}

      {activeTab === 'workout' && (
        <ActiveWorkoutView
          activeWorkout={activeWorkout}
          allWorkouts={workouts}
          onStartWorkout={handleStartWorkout}
          onUpdateWorkout={handleUpdateWorkout}
          onSaveWorkout={handleSaveWorkout}
          onDiscardWorkout={handleDeleteWorkout}
        />
      )}

      {activeTab === 'history' && (
        <WorkoutHistoryView
          workouts={workouts}
          onEditWorkout={handleEditFromHistory}
          onDeleteWorkout={handleDeleteWorkout}
        />
      )}

      {activeTab === 'stats' && <GymStatsView workouts={workouts} />}
    </div>
  );
}

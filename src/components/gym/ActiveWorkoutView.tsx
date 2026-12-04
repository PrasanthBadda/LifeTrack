import { Calendar, CheckCircle2, Dumbbell, Play, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  calculateWorkoutStats,
  getHighestWeightForExercise,
  getMergedExerciseCatalog,
} from '../../lib/gym';
import { formatLocalDateISO } from '../../lib/sleep';
import { generateId } from '../../lib/uuid';
import type { GymWorkoutRecord, WorkoutExercise } from '../../types/gym';
import { ExercisePicker } from './ExercisePicker';
import { ExerciseSetCard } from './ExerciseSetCard';

interface ActiveWorkoutViewProps {
  activeWorkout: GymWorkoutRecord | null;
  allWorkouts: GymWorkoutRecord[];
  onStartWorkout: (date: string, title: string) => Promise<void>;
  onUpdateWorkout: (workout: GymWorkoutRecord) => Promise<void>;
  onSaveWorkout: (workout: GymWorkoutRecord) => Promise<void>;
  onDiscardWorkout: (id: string) => Promise<void>;
}

export function ActiveWorkoutView({
  activeWorkout,
  allWorkouts,
  onStartWorkout,
  onUpdateWorkout,
  onSaveWorkout,
  onDiscardWorkout,
}: ActiveWorkoutViewProps) {
  const [startDate, setStartDate] = useState(() => formatLocalDateISO(new Date()));
  const [startTitle, setStartTitle] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  if (!activeWorkout) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Start a Workout Session
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Every set is saved locally as you go, even if you close the app mid-session.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void onStartWorkout(startDate, startTitle || 'Workout');
            setStartTitle('');
          }}
          className="mt-5 grid gap-3 sm:grid-cols-2"
        >
          <div>
            <label
              htmlFor="workout-start-date"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Calendar className="h-3.5 w-3.5 text-sky-400" />
              Workout date
            </label>
            <input
              id="workout-start-date"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="workout-start-title"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Session name (optional)
            </label>
            <input
              id="workout-start-title"
              type="text"
              value={startTitle}
              onChange={(e) => setStartTitle(e.target.value)}
              placeholder="e.g. Push Day, Legs, Full Body"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 active:scale-[0.99]"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Workout
            </button>
          </div>
        </form>
      </div>
    );
  }

  const stats = calculateWorkoutStats(activeWorkout);
  const catalog = getMergedExerciseCatalog(allWorkouts);

  const handleAddExercise = (name: string, isBodyweight: boolean) => {
    const bestWeight = isBodyweight
      ? null
      : getHighestWeightForExercise(allWorkouts, name, activeWorkout.id);

    const newExercise: WorkoutExercise = {
      id: generateId(),
      name,
      isBodyweight,
      sets: [
        {
          id: generateId(),
          setNumber: 1,
          reps: 10,
          weightKg: isBodyweight ? null : (bestWeight ?? 20),
          completed: false,
        },
      ],
    };

    void onUpdateWorkout({
      ...activeWorkout,
      exercises: [...activeWorkout.exercises, newExercise],
    });
  };

  const handleUpdateExercise = (updatedExercise: WorkoutExercise) => {
    void onUpdateWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((ex) =>
        ex.id === updatedExercise.id ? updatedExercise : ex,
      ),
    });
  };

  const handleRemoveExercise = (exerciseId: string) => {
    void onUpdateWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter((ex) => ex.id !== exerciseId),
    });
  };

  return (
    <div className="space-y-4">
      {/* Workout session header & live stats */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              aria-label="Workout name"
              value={activeWorkout.title}
              onChange={(e) =>
                void onUpdateWorkout({ ...activeWorkout, title: e.target.value })
              }
              className="rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-base font-semibold text-slate-100 hover:border-slate-700 focus:border-sky-500 focus:bg-slate-950 focus:outline-none"
            />
            <input
              type="date"
              aria-label="Workout date"
              value={activeWorkout.date}
              onChange={(e) =>
                void onUpdateWorkout({ ...activeWorkout, date: e.target.value })
              }
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            {!confirmDiscard ? (
              <button
                type="button"
                onClick={() => setConfirmDiscard(true)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDiscard(false);
                    void onDiscardWorkout(activeWorkout.id);
                  }}
                  className="rounded-lg bg-rose-500 px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => void onSaveWorkout(activeWorkout)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4" />
              Save Workout
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-center">
            <p className="text-[11px] text-slate-400">Exercises</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-100">
              {stats.exercisesCompleted}/{stats.totalExercises}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-center">
            <p className="text-[11px] text-slate-400">Sets</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-100">
              {stats.completedSets}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-center">
            <p className="text-[11px] text-slate-400">Reps</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-100">
              {stats.totalReps}
            </p>
          </div>
        </div>
      </div>

      {/* Exercise cards */}
      {activeWorkout.exercises.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-4 py-8 text-center text-xs text-slate-400">
          No exercises added yet. Tap <strong>Add Exercise</strong> below to start logging sets.
        </div>
      ) : (
        <div className="space-y-4">
          {activeWorkout.exercises.map((exercise) => (
            <ExerciseSetCard
              key={exercise.id}
              exercise={exercise}
              bestWeightKg={getHighestWeightForExercise(
                allWorkouts,
                exercise.name,
                activeWorkout.id,
              )}
              onUpdateExercise={handleUpdateExercise}
              onRemoveExercise={handleRemoveExercise}
            />
          ))}
        </div>
      )}

      <ExercisePicker catalog={catalog} onAddExercise={handleAddExercise} />
    </div>
  );
}

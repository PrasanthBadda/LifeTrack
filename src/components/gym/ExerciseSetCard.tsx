import { Check, Minus, Pencil, Plus, Trash2, Trophy } from 'lucide-react';
import { useState } from 'react';
import { calculateExerciseStats, renumberSets } from '../../lib/gym';
import { generateId } from '../../lib/uuid';
import type { WorkoutExercise, WorkoutSet } from '../../types/gym';

interface ExerciseSetCardProps {
  exercise: WorkoutExercise;
  bestWeightKg: number | null;
  onUpdateExercise: (updated: WorkoutExercise) => void;
  onRemoveExercise: (exerciseId: string) => void;
}

export function ExerciseSetCard({
  exercise,
  bestWeightKg,
  onUpdateExercise,
  onRemoveExercise,
}: ExerciseSetCardProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(exercise.name);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const stats = calculateExerciseStats(exercise);

  const handleSaveName = () => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onUpdateExercise({ ...exercise, name: trimmed });
    } else {
      setDraftName(exercise.name);
    }
    setEditingName(false);
  };

  const handleToggleBodyweight = () => {
    const nextBodyweight = !exercise.isBodyweight;
    const nextSets = exercise.sets.map((s) => ({
      ...s,
      weightKg: nextBodyweight ? null : (s.weightKg ?? 0),
    }));
    onUpdateExercise({
      ...exercise,
      isBodyweight: nextBodyweight,
      sets: nextSets,
    });
  };

  const handleAddSet = () => {
    const lastSet = exercise.sets[exercise.sets.length - 1];
    const newSet: WorkoutSet = {
      id: generateId(),
      setNumber: exercise.sets.length + 1,
      reps: lastSet ? lastSet.reps : 10,
      weightKg: exercise.isBodyweight
        ? null
        : lastSet
          ? lastSet.weightKg
          : (bestWeightKg ?? 20),
      completed: false,
    };

    onUpdateExercise({
      ...exercise,
      sets: [...exercise.sets, newSet],
    });
  };

  const handleUpdateSet = (setId: string, patch: Partial<WorkoutSet>) => {
    const nextSets = exercise.sets.map((set) =>
      set.id === setId ? { ...set, ...patch } : set,
    );
    onUpdateExercise({ ...exercise, sets: nextSets });
  };

  const handleDeleteSet = (setId: string) => {
    const nextSets = renumberSets(exercise.sets.filter((set) => set.id !== setId));
    onUpdateExercise({ ...exercise, sets: nextSets });
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
      {/* Exercise header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {editingName ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveName();
                  }
                }}
                autoFocus
                className="w-full max-w-xs rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm font-semibold text-slate-100 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-100">
                {exercise.name}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setDraftName(exercise.name);
                  setEditingName(true);
                }}
                aria-label="Edit exercise name"
                className="rounded-md p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleToggleBodyweight}
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  exercise.isBodyweight
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                    : 'border-slate-700 bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
                title="Toggle bodyweight exercise"
              >
                {exercise.isBodyweight ? 'Bodyweight' : 'Weighted'}
              </button>
            </div>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
            <span>
              {stats.completedSets}/{exercise.sets.length} sets done
            </span>
            {!exercise.isBodyweight && bestWeightKg !== null && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Trophy className="h-3 w-3" />
                Best: {bestWeightKg} kg
              </span>
            )}
          </div>
        </div>

        <div>
          {!confirmRemove ? (
            <button
              type="button"
              onClick={() => {
                if (exercise.sets.length === 0) {
                  onRemoveExercise(exercise.id);
                } else {
                  setConfirmRemove(true);
                }
              }}
              aria-label="Remove exercise"
              className="rounded-lg border border-slate-800 bg-slate-950/60 p-2 text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onRemoveExercise(exercise.id)}
                className="rounded-lg bg-rose-500 px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                Remove
              </button>
              <button
                type="button"
                onClick={() => setConfirmRemove(false)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sets list */}
      <div className="mt-4 space-y-2">
        {exercise.sets.length > 0 && (
          <div className="grid grid-cols-[2.25rem_1fr_1fr_2.75rem_2.25rem] items-center gap-2 px-1 text-[11px] font-medium tracking-wide text-slate-500 uppercase">
            <span className="text-center">Set</span>
            <span className="text-center">
              {exercise.isBodyweight ? 'Type' : 'Weight (kg)'}
            </span>
            <span className="text-center">Reps</span>
            <span className="text-center">Done</span>
            <span className="sr-only">Delete</span>
          </div>
        )}

        {exercise.sets.map((set) => (
          <div
            key={set.id}
            className={`grid grid-cols-[2.25rem_1fr_1fr_2.75rem_2.25rem] items-center gap-2 rounded-xl border p-1.5 transition-colors ${
              set.completed
                ? 'border-emerald-500/30 bg-emerald-500/10'
                : 'border-slate-800 bg-slate-950/70'
            }`}
          >
            <span className="text-center text-sm font-semibold text-slate-300">
              {set.setNumber}
            </span>

            {exercise.isBodyweight ? (
              <div className="flex min-h-11 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 text-xs font-medium text-slate-400">
                BW
              </div>
            ) : (
              <div className="flex min-h-11 items-center rounded-lg border border-slate-700 bg-slate-950">
                <button
                  type="button"
                  aria-label="Decrease weight"
                  onClick={() =>
                    handleUpdateSet(set.id, {
                      weightKg: Math.max(0, (set.weightKg ?? 0) - 2.5),
                    })
                  }
                  className="hidden h-11 w-8 shrink-0 items-center justify-center text-slate-400 hover:text-slate-100 sm:flex"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.5"
                  aria-label={`Set ${set.setNumber} weight in kg`}
                  value={set.weightKg ?? 0}
                  onChange={(e) => {
                    const parsed = Number.parseFloat(e.target.value);
                    handleUpdateSet(set.id, {
                      weightKg: Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
                    });
                  }}
                  className="w-full min-w-0 bg-transparent px-2 py-2 text-center text-sm font-semibold text-slate-100 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase weight"
                  onClick={() =>
                    handleUpdateSet(set.id, {
                      weightKg: (set.weightKg ?? 0) + 2.5,
                    })
                  }
                  className="hidden h-11 w-8 shrink-0 items-center justify-center text-slate-400 hover:text-slate-100 sm:flex"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="flex min-h-11 items-center rounded-lg border border-slate-700 bg-slate-950">
              <button
                type="button"
                aria-label="Decrease reps"
                onClick={() =>
                  handleUpdateSet(set.id, {
                    reps: Math.max(0, set.reps - 1),
                  })
                }
                className="hidden h-11 w-8 shrink-0 items-center justify-center text-slate-400 hover:text-slate-100 sm:flex"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                aria-label={`Set ${set.setNumber} repetitions`}
                value={set.reps}
                onChange={(e) => {
                  const parsed = Number.parseInt(e.target.value, 10);
                  handleUpdateSet(set.id, {
                    reps: Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
                  });
                }}
                className="w-full min-w-0 bg-transparent px-2 py-2 text-center text-sm font-semibold text-slate-100 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Increase reps"
                onClick={() =>
                  handleUpdateSet(set.id, {
                    reps: set.reps + 1,
                  })
                }
                className="hidden h-11 w-8 shrink-0 items-center justify-center text-slate-400 hover:text-slate-100 sm:flex"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                handleUpdateSet(set.id, { completed: !set.completed })
              }
              aria-label={
                set.completed ? 'Mark set incomplete' : 'Mark set complete'
              }
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                set.completed
                  ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-slate-100'
              }`}
            >
              <Check className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => handleDeleteSet(set.id)}
              aria-label={`Delete set ${set.setNumber}`}
              className="flex h-11 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleAddSet}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 active:scale-[0.99]"
      >
        <Plus className="h-4 w-4 text-sky-400" />
        Add Set
      </button>
    </div>
  );
}

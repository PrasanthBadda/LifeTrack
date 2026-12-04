import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { calculateWorkoutStats } from '../../lib/gym';
import { formatDisplayDate } from '../../lib/sleep';
import type { GymWorkoutRecord } from '../../types/gym';

interface WorkoutHistoryViewProps {
  workouts: GymWorkoutRecord[];
  onEditWorkout: (workout: GymWorkoutRecord) => void;
  onDeleteWorkout: (id: string) => Promise<void>;
}

export function WorkoutHistoryView({
  workouts,
  onEditWorkout,
  onDeleteWorkout,
}: WorkoutHistoryViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (workouts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 px-4 py-10 text-center text-xs text-slate-400">
        No workouts logged yet. Start a workout session to build your history.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {workouts.map((workout) => {
        const stats = calculateWorkoutStats(workout);
        const isExpanded = expandedId === workout.id;
        const isConfirming = confirmDeleteId === workout.id;

        return (
          <div
            key={workout.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 transition-colors hover:border-slate-700/80"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() =>
                  setExpandedId(isExpanded ? null : workout.id)
                }
                className="flex min-w-0 flex-1 items-start justify-between gap-3 text-left"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-slate-100">
                      {workout.title}
                    </h3>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        workout.status === 'completed'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                      }`}
                    >
                      {workout.status === 'completed' ? 'Saved' : 'In Progress'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {formatDisplayDate(workout.date)} · {stats.exercisesCompleted}{' '}
                    {stats.exercisesCompleted === 1 ? 'exercise' : 'exercises'} ·{' '}
                    {stats.completedSets} sets · {stats.totalReps} reps
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
              </button>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {!isConfirming ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onEditWorkout(workout)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {workout.status === 'in_progress' ? 'Resume' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(workout.id)}
                      aria-label="Delete workout"
                      className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(null);
                        void onDeleteWorkout(workout.id);
                      }}
                      className="rounded-lg bg-rose-500 px-2.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {isExpanded && (
              <div className="mt-4 space-y-3 border-t border-slate-800 pt-3">
                {workout.exercises.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No exercises recorded in this session.
                  </p>
                ) : (
                  workout.exercises.map((exercise) => (
                    <div
                      key={exercise.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-200">
                          {exercise.name}
                        </p>
                        {exercise.isBodyweight && (
                          <span className="text-[11px] text-sky-300">Bodyweight</span>
                        )}
                      </div>
                      <div className="mt-2 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-800 text-[11px] text-slate-500">
                              <th className="py-1 pr-3 font-medium">Set</th>
                              <th className="py-1 pr-3 font-medium">Weight</th>
                              <th className="py-1 pr-3 font-medium">Reps</th>
                              <th className="py-1 font-medium">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {exercise.sets.map((set) => (
                              <tr
                                key={set.id}
                                className="border-b border-slate-800/50 last:border-none"
                              >
                                <td className="py-1.5 pr-3 text-slate-300">
                                  {set.setNumber}
                                </td>
                                <td className="py-1.5 pr-3 text-slate-200">
                                  {exercise.isBodyweight
                                    ? 'BW'
                                    : `${set.weightKg ?? 0} kg`}
                                </td>
                                <td className="py-1.5 pr-3 text-slate-200">
                                  {set.reps}
                                </td>
                                <td className="py-1.5">
                                  <span
                                    className={
                                      set.completed
                                        ? 'text-emerald-400'
                                        : 'text-slate-500'
                                    }
                                  >
                                    {set.completed ? 'Done' : 'Pending'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

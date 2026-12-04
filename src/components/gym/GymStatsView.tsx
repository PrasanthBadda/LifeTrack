import { TrendingUp, Trophy } from 'lucide-react';
import { useState } from 'react';
import {
  getExerciseHistory,
  getHighestWeightForExercise,
  getLoggedExerciseNames,
  getPeriodStats,
} from '../../lib/gym';
import { formatDisplayDate } from '../../lib/sleep';
import type { GymWorkoutRecord } from '../../types/gym';

interface GymStatsViewProps {
  workouts: GymWorkoutRecord[];
}

export function GymStatsView({ workouts }: GymStatsViewProps) {
  const loggedExercises = getLoggedExerciseNames(workouts);
  const [selectedExercise, setSelectedExercise] = useState<string>('');

  const activeExercise =
    selectedExercise && loggedExercises.includes(selectedExercise)
      ? selectedExercise
      : (loggedExercises[0] ?? '');

  const weeklyStats = getPeriodStats(workouts, 7);
  const monthlyStats = getPeriodStats(workouts, 30);

  const exerciseHistory = activeExercise
    ? getExerciseHistory(workouts, activeExercise)
    : [];
  const bestWeightKg = activeExercise
    ? getHighestWeightForExercise(workouts, activeExercise)
    : null;

  // Chronological order (oldest -> newest) for progression chart
  const progressionSeries = [...exerciseHistory].reverse().slice(-8);
  const maxProgressionWeight = Math.max(
    1,
    ...progressionSeries.map((p) => p.maxWeightKg ?? p.totalReps),
  );

  return (
    <div className="space-y-6">
      {/* 7-day and 30-day summaries */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <h2 className="text-sm font-semibold text-slate-100">Last 7 Days</h2>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[11px] text-slate-400">Workouts</p>
              <p className="mt-1 text-lg font-semibold text-slate-100">
                {weeklyStats.workoutsCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[11px] text-slate-400">Sets</p>
              <p className="mt-1 text-base font-semibold text-slate-100">
                {weeklyStats.totalSets}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[11px] text-slate-400">Reps</p>
              <p className="mt-1 text-base font-semibold text-slate-100">
                {weeklyStats.totalReps}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <h2 className="text-sm font-semibold text-slate-100">Last 30 Days</h2>
          <div className="mt-3 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[11px] text-slate-400">Workouts</p>
              <p className="mt-1 text-lg font-semibold text-slate-100">
                {monthlyStats.workoutsCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[11px] text-slate-400">Sets</p>
              <p className="mt-1 text-base font-semibold text-slate-100">
                {monthlyStats.totalSets}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-[11px] text-slate-400">Reps</p>
              <p className="mt-1 text-base font-semibold text-slate-100">
                {monthlyStats.totalReps}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Exercise strength progression */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Exercise Progression
            </h2>
          </div>

          {loggedExercises.length > 0 && (
            <select
              aria-label="Select exercise for progression"
              value={activeExercise}
              onChange={(e) => setSelectedExercise(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              {loggedExercises.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </div>

        {!activeExercise ? (
          <p className="mt-4 text-xs text-slate-400">
            Complete sets in a workout to track exercise progression over time.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              {bestWeightKg !== null && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-medium text-amber-300">
                  <Trophy className="h-3.5 w-3.5" />
                  Personal Best: {bestWeightKg} kg
                </span>
              )}
              <span className="text-slate-400">
                {exerciseHistory.length}{' '}
                {exerciseHistory.length === 1 ? 'session' : 'sessions'} logged
              </span>
            </div>

            {progressionSeries.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 pt-5 pb-3">
                <div className="flex h-32 items-end gap-2 sm:gap-3">
                  {progressionSeries.map((point) => {
                    const metric = point.maxWeightKg ?? point.totalReps;
                    const heightPct = Math.max(
                      12,
                      Math.round((metric / maxProgressionWeight) * 100),
                    );
                    return (
                      <div
                        key={point.workoutId}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                        title={`${point.date}: ${
                          point.maxWeightKg !== null
                            ? `${point.maxWeightKg} kg max`
                            : `${point.totalReps} reps`
                        }`}
                      >
                        <span className="text-[10px] font-medium text-slate-300">
                          {point.maxWeightKg !== null
                            ? `${point.maxWeightKg}kg`
                            : `${point.totalReps}r`}
                        </span>
                        <div className="flex w-full flex-1 items-end justify-center">
                          <div
                            className="w-full max-w-8 rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-400"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="truncate text-[10px] text-slate-400">
                          {point.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2">
              {exerciseHistory.slice(0, 5).map((point) => (
                <div
                  key={point.workoutId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-200">
                      {formatDisplayDate(point.date)}
                    </span>
                    <span className="ml-2 text-slate-400">
                      ({point.workoutTitle})
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                    <span>{point.sets.length} sets</span>
                    <span>{point.totalReps} reps</span>
                    {point.maxWeightKg !== null && (
                      <span className="font-semibold text-amber-300">
                        Max {point.maxWeightKg} kg
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

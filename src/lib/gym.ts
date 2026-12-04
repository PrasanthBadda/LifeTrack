import type {
  ExerciseCatalogItem,
  ExerciseHistoryPoint,
  GymPeriodStats,
  GymWorkoutRecord,
  WorkoutExercise,
  WorkoutSet,
  WorkoutStats,
} from '../types/gym';
import { addDaysISO, formatLocalDateISO } from './sleep.ts';

export const DEFAULT_EXERCISE_CATALOG: ExerciseCatalogItem[] = [
  { name: 'Bench Press', isBodyweight: false },
  { name: 'Incline Dumbbell Press', isBodyweight: false },
  { name: 'Squat', isBodyweight: false },
  { name: 'Deadlift', isBodyweight: false },
  { name: 'Romanian Deadlift', isBodyweight: false },
  { name: 'Overhead Press', isBodyweight: false },
  { name: 'Barbell Row', isBodyweight: false },
  { name: 'Lat Pulldown', isBodyweight: false },
  { name: 'Seated Cable Row', isBodyweight: false },
  { name: 'Leg Press', isBodyweight: false },
  { name: 'Dumbbell Curl', isBodyweight: false },
  { name: 'Tricep Pushdown', isBodyweight: false },
  { name: 'Lateral Raise', isBodyweight: false },
  { name: 'Pull-ups', isBodyweight: true },
  { name: 'Chin-ups', isBodyweight: true },
  { name: 'Push-ups', isBodyweight: true },
  { name: 'Dips', isBodyweight: true },
  { name: 'Lunges', isBodyweight: true },
  { name: 'Plank', isBodyweight: true },
];

export function normalizeExerciseName(name: string): string {
  return name.trim().toLowerCase();
}

export function getMergedExerciseCatalog(
  workouts: GymWorkoutRecord[],
): ExerciseCatalogItem[] {
  const map = new Map<string, ExerciseCatalogItem>();

  for (const item of DEFAULT_EXERCISE_CATALOG) {
    map.set(normalizeExerciseName(item.name), item);
  }

  for (const workout of workouts) {
    for (const exercise of workout.exercises) {
      const key = normalizeExerciseName(exercise.name);
      if (key && !map.has(key)) {
        map.set(key, {
          name: exercise.name.trim(),
          isBodyweight: exercise.isBodyweight,
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function renumberSets(sets: WorkoutSet[]): WorkoutSet[] {
  return sets.map((set, index) => ({
    ...set,
    setNumber: index + 1,
  }));
}

export function calculateExerciseStats(exercise: WorkoutExercise): {
  completedSets: number;
  totalReps: number;
  maxWeightKg: number | null;
} {
  let completedSets = 0;
  let totalReps = 0;
  let maxWeightKg: number | null = null;

  for (const set of exercise.sets) {
    if (!set.completed) {
      continue;
    }
    completedSets += 1;
    totalReps += set.reps;

    if (!exercise.isBodyweight && set.weightKg !== null && set.weightKg > 0) {
      maxWeightKg =
        maxWeightKg === null ? set.weightKg : Math.max(maxWeightKg, set.weightKg);
    }
  }

  return {
    completedSets,
    totalReps,
    maxWeightKg,
  };
}

export function calculateWorkoutStats(workout: GymWorkoutRecord): WorkoutStats {
  let exercisesCompleted = 0;
  let completedSets = 0;
  let totalSets = 0;
  let totalReps = 0;

  for (const exercise of workout.exercises) {
    totalSets += exercise.sets.length;
    const stats = calculateExerciseStats(exercise);
    if (stats.completedSets > 0) {
      exercisesCompleted += 1;
    }
    completedSets += stats.completedSets;
    totalReps += stats.totalReps;
  }

  return {
    exercisesCompleted,
    totalExercises: workout.exercises.length,
    completedSets,
    totalSets,
    totalReps,
  };
}

export function getHighestWeightForExercise(
  workouts: GymWorkoutRecord[],
  exerciseName: string,
  excludeWorkoutId?: string,
): number | null {
  const target = normalizeExerciseName(exerciseName);
  if (!target) {
    return null;
  }

  let best: number | null = null;
  for (const workout of workouts) {
    if (excludeWorkoutId && workout.id === excludeWorkoutId) {
      continue;
    }
    for (const exercise of workout.exercises) {
      if (normalizeExerciseName(exercise.name) !== target || exercise.isBodyweight) {
        continue;
      }
      for (const set of exercise.sets) {
        if (set.completed && set.weightKg !== null && set.weightKg > 0) {
          best = best === null ? set.weightKg : Math.max(best, set.weightKg);
        }
      }
    }
  }

  return best;
}

export function getExerciseHistory(
  workouts: GymWorkoutRecord[],
  exerciseName: string,
): ExerciseHistoryPoint[] {
  const target = normalizeExerciseName(exerciseName);
  if (!target) {
    return [];
  }

  const points: ExerciseHistoryPoint[] = [];

  for (const workout of workouts) {
    const matching = workout.exercises.filter(
      (ex) => normalizeExerciseName(ex.name) === target,
    );
    if (matching.length === 0) {
      continue;
    }

    const sets = matching.flatMap((ex) => ex.sets).filter((s) => s.completed);
    if (sets.length === 0) {
      continue;
    }

    let maxWeightKg: number | null = null;
    let totalReps = 0;

    for (const ex of matching) {
      const exStats = calculateExerciseStats(ex);
      totalReps += exStats.totalReps;
      if (exStats.maxWeightKg !== null) {
        maxWeightKg =
          maxWeightKg === null
            ? exStats.maxWeightKg
            : Math.max(maxWeightKg, exStats.maxWeightKg);
      }
    }

    points.push({
      workoutId: workout.id,
      date: workout.date,
      workoutTitle: workout.title,
      maxWeightKg,
      totalReps,
      sets,
    });
  }

  return points.sort((a, b) => b.date.localeCompare(a.date));
}

export function getLoggedExerciseNames(workouts: GymWorkoutRecord[]): string[] {
  const seen = new Map<string, string>();
  for (const workout of workouts) {
    for (const ex of workout.exercises) {
      const key = normalizeExerciseName(ex.name);
      if (key && !seen.has(key)) {
        seen.set(key, ex.name.trim());
      }
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

export function getPeriodStats(
  workouts: GymWorkoutRecord[],
  daysBack: number,
  referenceDate: Date = new Date(),
): GymPeriodStats {
  const todayISO = formatLocalDateISO(referenceDate);
  const startISO = addDaysISO(todayISO, -(daysBack - 1));

  let workoutsCount = 0;
  let totalSets = 0;
  let totalReps = 0;

  for (const workout of workouts) {
    if (workout.date < startISO || workout.date > todayISO) {
      continue;
    }
    const stats = calculateWorkoutStats(workout);
    if (stats.completedSets === 0 && workout.status !== 'completed') {
      continue;
    }
    workoutsCount += 1;
    totalSets += stats.completedSets;
    totalReps += stats.totalReps;
  }

  return {
    workoutsCount,
    totalSets,
    totalReps,
  };
}

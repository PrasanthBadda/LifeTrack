import type { BaseRecord } from '../db/dexie';

export type WorkoutStatus = 'in_progress' | 'completed';

export interface WorkoutSet {
  id: string;
  setNumber: number;
  reps: number;
  /** Weight in kilograms; null for bodyweight sets. */
  weightKg: number | null;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  isBodyweight: boolean;
  sets: WorkoutSet[];
}

export interface GymWorkoutRecord extends BaseRecord {
  entryType: 'workout';
  /** YYYY-MM-DD */
  date: string;
  title: string;
  status: WorkoutStatus;
  exercises: WorkoutExercise[];
}

export interface WorkoutStats {
  exercisesCompleted: number;
  totalExercises: number;
  completedSets: number;
  totalSets: number;
  totalReps: number;
}

export interface GymPeriodStats {
  workoutsCount: number;
  totalSets: number;
  totalReps: number;
}

export interface ExerciseHistoryPoint {
  workoutId: string;
  date: string;
  workoutTitle: string;
  maxWeightKg: number | null;
  totalReps: number;
  sets: WorkoutSet[];
}

export interface ExerciseCatalogItem {
  name: string;
  isBodyweight: boolean;
}

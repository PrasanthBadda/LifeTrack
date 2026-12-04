import { generateId } from '../lib/uuid';
import type { GymWorkoutRecord } from '../types/gym';
import { db, type GymEntryRecord } from './dexie';

function isWorkoutRecord(record: GymEntryRecord): record is GymWorkoutRecord {
  return 'entryType' in record && record.entryType === 'workout';
}

function compareWorkoutsDesc(a: GymWorkoutRecord, b: GymWorkoutRecord): number {
  if (a.date !== b.date) {
    return b.date.localeCompare(a.date);
  }
  return b.updatedAt.localeCompare(a.updatedAt);
}

export async function listWorkouts(): Promise<GymWorkoutRecord[]> {
  const all = await db.gymEntries.toArray();
  return all
    .filter((entry): entry is GymWorkoutRecord => isWorkoutRecord(entry) && !entry.deletedAt)
    .sort(compareWorkoutsDesc);
}

export async function createWorkout(
  date: string,
  title = 'Workout',
): Promise<GymWorkoutRecord> {
  const now = new Date().toISOString();
  const record: GymWorkoutRecord = {
    id: generateId(),
    entryType: 'workout',
    date,
    title: title.trim() || 'Workout',
    status: 'in_progress',
    exercises: [],
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
    deletedAt: null,
  };

  await db.gymEntries.put(record);
  return record;
}

export async function updateWorkout(
  workout: GymWorkoutRecord,
): Promise<GymWorkoutRecord> {
  const updated: GymWorkoutRecord = {
    ...workout,
    title: workout.title.trim() || 'Workout',
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
  };

  await db.gymEntries.put(updated);
  return updated;
}

export async function completeWorkout(id: string): Promise<GymWorkoutRecord> {
  const existing = await db.gymEntries.get(id);
  if (!existing || !isWorkoutRecord(existing)) {
    throw new Error('Workout not found.');
  }

  const updated: GymWorkoutRecord = {
    ...existing,
    status: 'completed',
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
  };

  await db.gymEntries.put(updated);
  return updated;
}

export async function deleteWorkout(id: string): Promise<void> {
  await db.gymEntries.delete(id);
}

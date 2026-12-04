import { validateSleepInput } from '../lib/sleep';
import { generateId } from '../lib/uuid';
import type { SleepEntryInput, SleepRecord } from '../types/sleep';
import { db, type WellbeingEntryRecord } from './dexie';

function isSleepRecord(record: WellbeingEntryRecord): record is SleepRecord {
  return 'entryType' in record && record.entryType === 'sleep';
}

function compareSleepRecordsDesc(a: SleepRecord, b: SleepRecord): number {
  const aKey = `${a.sleepDate}T${a.bedtime}`;
  const bKey = `${b.sleepDate}T${b.bedtime}`;
  if (aKey !== bKey) {
    return bKey.localeCompare(aKey);
  }
  return b.updatedAt.localeCompare(a.updatedAt);
}

export async function listSleepRecords(): Promise<SleepRecord[]> {
  const all = await db.wellbeingEntries.toArray();
  return all
    .filter((entry): entry is SleepRecord => isSleepRecord(entry) && !entry.deletedAt)
    .sort(compareSleepRecordsDesc);
}

export async function createSleepRecord(input: SleepEntryInput): Promise<SleepRecord> {
  const validation = validateSleepInput(input);
  if (!validation.valid) {
    throw new Error(validation.error ?? 'Invalid sleep entry.');
  }

  const now = new Date().toISOString();
  const sleepDate = input.sleepDate.trim();
  const bedtime = input.bedtime.trim();
  const wakeDate = input.wakeDate.trim() || null;
  const wakeTime = input.wakeTime.trim() || null;

  const record: SleepRecord = {
    id: generateId(),
    entryType: 'sleep',
    date: wakeDate ?? sleepDate,
    sleepDate,
    bedtime,
    wakeDate,
    wakeTime,
    durationMinutes: validation.durationMinutes,
    status: validation.status,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
    deletedAt: null,
  };

  await db.wellbeingEntries.put(record);
  return record;
}

export async function updateSleepRecord(
  id: string,
  input: SleepEntryInput,
): Promise<SleepRecord> {
  const existing = await db.wellbeingEntries.get(id);
  if (!existing || !isSleepRecord(existing)) {
    throw new Error('Sleep record not found.');
  }

  const validation = validateSleepInput(input);
  if (!validation.valid) {
    throw new Error(validation.error ?? 'Invalid sleep entry.');
  }

  const sleepDate = input.sleepDate.trim();
  const bedtime = input.bedtime.trim();
  const wakeDate = input.wakeDate.trim() || null;
  const wakeTime = input.wakeTime.trim() || null;

  const updated: SleepRecord = {
    ...existing,
    date: wakeDate ?? sleepDate,
    sleepDate,
    bedtime,
    wakeDate,
    wakeTime,
    durationMinutes: validation.durationMinutes,
    status: validation.status,
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
  };

  await db.wellbeingEntries.put(updated);
  return updated;
}

export async function deleteSleepRecord(id: string): Promise<void> {
  await db.wellbeingEntries.delete(id);
}

import type { BaseRecord } from '../db/dexie';

export type SleepEntryStatus = 'incomplete' | 'complete';

export interface SleepRecord extends BaseRecord {
  entryType: 'sleep';
  /** Canonical YYYY-MM-DD date (wakeDate when complete, otherwise sleepDate). */
  date: string;
  sleepDate: string;
  bedtime: string;
  wakeDate: string | null;
  wakeTime: string | null;
  /** Stored only when status === 'complete'; always null for incomplete entries. */
  durationMinutes: number | null;
  status: SleepEntryStatus;
}

export interface SleepEntryInput {
  sleepDate: string;
  bedtime: string;
  wakeDate: string;
  wakeTime: string;
}

export interface SleepValidationResult {
  valid: boolean;
  error?: string;
  status: SleepEntryStatus;
  durationMinutes: number | null;
}

export interface DailySleepPoint {
  date: string;
  dayLabel: string;
  shortDate: string;
  durationMinutes: number;
  hasEntry: boolean;
}

export interface WeeklySleepSummary {
  days: DailySleepPoint[];
  averageMinutes: number | null;
  totalMinutes: number;
  completedNights: number;
  longestMinutes: number | null;
}

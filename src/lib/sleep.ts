import type {
  DailySleepPoint,
  SleepEntryInput,
  SleepRecord,
  SleepValidationResult,
  WeeklySleepSummary,
} from '../types/sleep';

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^(\d{2}):(\d{2})$/;

export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatLocalTimeHHMM(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function addDaysISO(dateISO: string, offsetDays: number): string {
  const parsed = parseLocalDateTime(dateISO, '00:00');
  if (!parsed) {
    return dateISO;
  }
  parsed.setDate(parsed.getDate() + offsetDays);
  return formatLocalDateISO(parsed);
}

/**
 * Parses YYYY-MM-DD and HH:mm in local time without UTC offset shifts.
 */
export function parseLocalDateTime(dateStr: string, timeStr: string): Date | null {
  const dateMatch = DATE_RE.exec(dateStr.trim());
  const timeMatch = TIME_RE.exec(timeStr.trim());
  if (!dateMatch || !timeMatch) {
    return null;
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);

  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) {
    return null;
  }

  const result = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (
    result.getFullYear() !== year ||
    result.getMonth() !== month - 1 ||
    result.getDate() !== day
  ) {
    return null;
  }

  return result;
}

/**
 * Calculates total sleep duration in minutes.
 * Returns null if wakeDate or wakeTime is missing (incomplete entry).
 */
export function calculateSleepDurationMinutes(
  sleepDate: string,
  bedtime: string,
  wakeDate: string | null,
  wakeTime: string | null,
): number | null {
  if (!wakeDate || !wakeTime) {
    return null;
  }

  const start = parseLocalDateTime(sleepDate, bedtime);
  const end = parseLocalDateTime(wakeDate, wakeTime);
  if (!start || !end) {
    return null;
  }

  const diffMinutes = Math.round((end.getTime() - start.getTime()) / 60000);
  return diffMinutes > 0 ? diffMinutes : null;
}

export function validateSleepInput(input: SleepEntryInput): SleepValidationResult {
  const sleepDate = input.sleepDate.trim();
  const bedtime = input.bedtime.trim();
  const wakeDate = input.wakeDate.trim();
  const wakeTime = input.wakeTime.trim();

  if (!sleepDate || !bedtime) {
    return {
      valid: false,
      error: 'Please enter both sleep date and bedtime.',
      status: 'incomplete',
      durationMinutes: null,
    };
  }

  const start = parseLocalDateTime(sleepDate, bedtime);
  if (!start) {
    return {
      valid: false,
      error: 'Please enter a valid sleep date and bedtime.',
      status: 'incomplete',
      durationMinutes: null,
    };
  }

  const hasWakeDate = wakeDate.length > 0;
  const hasWakeTime = wakeTime.length > 0;

  if (!hasWakeDate && !hasWakeTime) {
    return {
      valid: true,
      status: 'incomplete',
      durationMinutes: null,
    };
  }

  if (hasWakeDate !== hasWakeTime) {
    return {
      valid: false,
      error:
        'Provide both wake-up date and wake-up time, or leave both blank to save an incomplete entry.',
      status: 'incomplete',
      durationMinutes: null,
    };
  }

  const end = parseLocalDateTime(wakeDate, wakeTime);
  if (!end) {
    return {
      valid: false,
      error: 'Please enter a valid wake-up date and wake-up time.',
      status: 'incomplete',
      durationMinutes: null,
    };
  }

  if (end.getTime() <= start.getTime()) {
    return {
      valid: false,
      error: 'Wake-up time must be after bedtime.',
      status: 'incomplete',
      durationMinutes: null,
    };
  }

  const durationMinutes = Math.round((end.getTime() - start.getTime()) / 60000);
  return {
    valid: true,
    status: 'complete',
    durationMinutes,
  };
}

export function formatDuration(minutes: number | null): string {
  if (minutes === null || minutes <= 0) {
    return '—';
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
}

export function formatDisplayTime(timeStr: string | null): string {
  if (!timeStr) {
    return '—';
  }
  const match = TIME_RE.exec(timeStr.trim());
  if (!match) {
    return timeStr;
  }
  const hour24 = Number(match[1]);
  const minute = match[2];
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${minute} ${period}`;
}

export function formatDisplayDate(dateISO: string | null): string {
  if (!dateISO) {
    return '—';
  }
  const parsed = parseLocalDateTime(dateISO, '12:00');
  if (!parsed) {
    return dateISO;
  }
  return parsed.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getTodaySleepRecord(
  records: SleepRecord[],
  referenceDate: Date = new Date(),
): SleepRecord | null {
  const todayISO = formatLocalDateISO(referenceDate);
  const matching = records.filter(
    (record) => record.wakeDate === todayISO || record.date === todayISO,
  );
  if (matching.length === 0) {
    return null;
  }
  return matching[0];
}

export function getWeeklySleepSummary(
  records: SleepRecord[],
  referenceDate: Date = new Date(),
): WeeklySleepSummary {
  const todayISO = formatLocalDateISO(referenceDate);
  const dayTotals = new Map<string, number>();

  for (const record of records) {
    if (record.status !== 'complete' || record.durationMinutes === null) {
      continue;
    }
    const key = record.wakeDate ?? record.date;
    dayTotals.set(key, (dayTotals.get(key) ?? 0) + record.durationMinutes);
  }

  const days: DailySleepPoint[] = [];
  let totalMinutes = 0;
  let completedNights = 0;
  let longestMinutes: number | null = null;

  for (let offset = -6; offset <= 0; offset += 1) {
    const dateISO = addDaysISO(todayISO, offset);
    const parsed = parseLocalDateTime(dateISO, '12:00');
    const dayLabel = parsed
      ? parsed.toLocaleDateString(undefined, { weekday: 'short' })
      : dateISO;
    const shortDate = parsed
      ? parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      : dateISO;

    const durationMinutes = dayTotals.get(dateISO) ?? 0;
    const hasEntry = dayTotals.has(dateISO);

    if (hasEntry) {
      totalMinutes += durationMinutes;
      completedNights += 1;
      longestMinutes =
        longestMinutes === null ? durationMinutes : Math.max(longestMinutes, durationMinutes);
    }

    days.push({
      date: dateISO,
      dayLabel,
      shortDate,
      durationMinutes,
      hasEntry,
    });
  }

  return {
    days,
    averageMinutes:
      completedNights > 0 ? Math.round(totalMinutes / completedNights) : null,
    totalMinutes,
    completedNights,
    longestMinutes,
  };
}

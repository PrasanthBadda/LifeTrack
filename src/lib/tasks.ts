import type {
  LevelInfo,
  TaskDashboardStats,
  TaskFilterOptions,
  TaskPriority,
  TaskRecord,
  UserProgressRecord,
} from '../types/tasks';

export const PREDEFINED_TASK_CATEGORIES: string[] = [
  'Personal',
  'Academic',
  'Career',
  'Programming',
  'Projects',
  'Health',
  'Other',
];

export const TASK_PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const DEFAULT_USER_PROGRESS: UserProgressRecord = {
  id: 'default',
  pointsBalance: 0,
  totalXp: 0,
  updatedAt: new Date(0).toISOString(),
  syncStatus: 'local',
};

/**
 * Returns the current YYYY-MM-DD date string in Asia/Kolkata (IST, UTC+05:30).
 */
export function getTodayISTDateISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * Computes the exact UTC epoch milliseconds for an IST deadline.
 * - Date-only deadlines expire at 23:59:59.999 IST.
 * - Date + time deadlines expire at the specified HH:mm:00.000 IST.
 */
export function getDeadlineTimestampMs(
  deadlineDate: string,
  deadlineTime: string | null,
): number {
  const timePart = deadlineTime ? `${deadlineTime}:00.000` : '23:59:59.999';
  const parsed = Date.parse(`${deadlineDate}T${timePart}+05:30`);
  return parsed;
}

export function isTaskDeadlinePassed(
  deadlineDate: string,
  deadlineTime: string | null,
  now: Date = new Date(),
): boolean {
  const deadlineMs = getDeadlineTimestampMs(deadlineDate, deadlineTime);
  if (Number.isNaN(deadlineMs)) {
    return false;
  }
  return now.getTime() > deadlineMs;
}

export function formatISTDeadline(
  deadlineDate: string,
  deadlineTime: string | null,
): string {
  const ms = getDeadlineTimestampMs(deadlineDate, deadlineTime);
  if (Number.isNaN(ms)) {
    return deadlineDate;
  }

  const datePart = new Intl.DateTimeFormat(undefined, {
    timeZone: 'Asia/Kolkata',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(ms));

  if (!deadlineTime) {
    return `${datePart} · 11:59 PM IST`;
  }

  const timePart = new Intl.DateTimeFormat(undefined, {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(ms));

  return `${datePart} · ${timePart} IST`;
}

/**
 * Progressive XP requirement per level:
 * Level 1 -> 2: 100 XP
 * Level 2 -> 3: 150 XP
 * Level 3 -> 4: 225 XP
 * Level L -> L+1: round(100 * 1.5^(L - 1))
 */
export function getXpRequiredForLevel(level: number): number {
  if (level < 1) {
    return 100;
  }
  return Math.round(100 * Math.pow(1.5, level - 1));
}

export function calculateLevelFromXp(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remaining = safeXp;
  let required = getXpRequiredForLevel(level);

  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = getXpRequiredForLevel(level);
  }

  const progressPercent = Math.min(
    100,
    Math.round((remaining / required) * 100),
  );

  return {
    level,
    totalXp: safeXp,
    xpIntoCurrentLevel: remaining,
    xpRequiredForNextLevel: required,
    progressPercent,
  };
}

export function getAvailableTaskCategories(tasks: TaskRecord[]): string[] {
  const seen = new Set<string>(PREDEFINED_TASK_CATEGORIES);
  for (const task of tasks) {
    const cat = task.category.trim();
    if (cat) {
      seen.add(cat);
    }
  }
  return Array.from(seen);
}

export function filterAndSortTasks(
  tasks: TaskRecord[],
  options: TaskFilterOptions,
): TaskRecord[] {
  const query = options.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (options.tab !== 'all' && task.status !== options.tab) {
      return false;
    }

    if (
      options.category !== 'all' &&
      task.category.toLowerCase() !== options.category.toLowerCase()
    ) {
      return false;
    }

    if (options.priority !== 'all' && task.priority !== options.priority) {
      return false;
    }

    if (options.deadlineDate && task.deadlineDate !== options.deadlineDate) {
      return false;
    }

    if (query) {
      const haystack = `${task.title} ${task.description}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  return filtered.sort((a, b) => {
    switch (options.sortBy) {
      case 'deadline_desc':
        return (
          getDeadlineTimestampMs(b.deadlineDate, b.deadlineTime) -
          getDeadlineTimestampMs(a.deadlineDate, a.deadlineTime)
        );
      case 'priority': {
        const diff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        if (diff !== 0) {
          return diff;
        }
        return (
          getDeadlineTimestampMs(a.deadlineDate, a.deadlineTime) -
          getDeadlineTimestampMs(b.deadlineDate, b.deadlineTime)
        );
      }
      case 'newest':
        return b.createdAt.localeCompare(a.createdAt);
      case 'oldest':
        return a.createdAt.localeCompare(b.createdAt);
      case 'alphabetical':
        return a.title.localeCompare(b.title);
      case 'deadline_asc':
      default:
        return (
          getDeadlineTimestampMs(a.deadlineDate, a.deadlineTime) -
          getDeadlineTimestampMs(b.deadlineDate, b.deadlineTime)
        );
    }
  });
}

export function calculateTaskDashboardStats(
  tasks: TaskRecord[],
  progress: UserProgressRecord,
): TaskDashboardStats {
  let pendingCount = 0;
  let completedCount = 0;
  let overdueCount = 0;
  let completedLateCount = 0;

  for (const task of tasks) {
    switch (task.status) {
      case 'pending':
        pendingCount += 1;
        break;
      case 'completed':
        completedCount += 1;
        break;
      case 'overdue':
        overdueCount += 1;
        break;
      case 'completed_late':
        completedLateCount += 1;
        break;
    }
  }

  return {
    totalTasks: tasks.length,
    pendingCount,
    completedCount,
    overdueCount,
    completedLateCount,
    pointsBalance: progress.pointsBalance,
    levelInfo: calculateLevelFromXp(progress.totalXp),
  };
}

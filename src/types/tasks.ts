import type { BaseRecord, SyncStatus } from '../db/dexie';

export type TaskStatus = 'pending' | 'completed' | 'overdue' | 'completed_late';

export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskSortOption =
  | 'deadline_asc'
  | 'deadline_desc'
  | 'priority'
  | 'newest'
  | 'oldest'
  | 'alphabetical';

export type TaskTabFilter = 'all' | TaskStatus;

export interface TaskRecord extends BaseRecord {
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  /** YYYY-MM-DD in Asia/Kolkata (IST) */
  deadlineDate: string;
  /** Optional HH:mm in Asia/Kolkata (IST); null means 23:59:59 IST */
  deadlineTime: string | null;
  rewardPoints: number;
  penaltyPoints: number;
  status: TaskStatus;
  completedAt: string | null;
  rewardApplied: boolean;
  penaltyApplied: boolean;
  xpAwarded: number;
}

export interface TaskInput {
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  deadlineDate: string;
  deadlineTime: string | null;
  rewardPoints: number;
  penaltyPoints: number;
}

export type TaskTransactionType = 'reward' | 'penalty' | 'completed_late';

export interface TaskTransactionRecord {
  id: string;
  taskId: string;
  taskTitleSnapshot: string;
  type: TaskTransactionType;
  pointsDelta: number;
  xpDelta: number;
  reason: string;
  timestamp: string;
  syncStatus: SyncStatus;
}

export interface UserProgressRecord {
  id: 'default';
  pointsBalance: number;
  totalXp: number;
  updatedAt: string;
  syncStatus: SyncStatus;
}

export interface LevelInfo {
  level: number;
  totalXp: number;
  xpIntoCurrentLevel: number;
  xpRequiredForNextLevel: number;
  progressPercent: number;
}

export interface TaskFilterOptions {
  tab: TaskTabFilter;
  search: string;
  category: string;
  priority: TaskPriority | 'all';
  deadlineDate: string;
  sortBy: TaskSortOption;
}

export interface TaskDashboardStats {
  totalTasks: number;
  pendingCount: number;
  completedCount: number;
  overdueCount: number;
  completedLateCount: number;
  pointsBalance: number;
  levelInfo: LevelInfo;
}

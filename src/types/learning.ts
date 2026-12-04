import type { BaseRecord } from '../db/dexie';

export type LearningSectionType = 'learned' | 'want_to_learn';

export type LearningPriority = 'low' | 'medium' | 'high';

export type LearningSortOption =
  | 'newest'
  | 'oldest'
  | 'alphabetical'
  | 'priority'
  | 'recently_completed';

export interface LearningResource {
  id: string;
  name: string;
  url: string;
  description?: string;
}

export interface LearningRecord extends BaseRecord {
  entryType: 'learning';
  /** Canonical YYYY-MM-DD date for indexing */
  date: string;
  topicName: string;
  category: string;
  description: string;
  sectionType: LearningSectionType;
  priority: LearningPriority;
  reasonToLearn?: string;
  learningDate: string | null;
  plannedDate: string | null;
  completionDate: string | null;
  notes: string;
  importantConcepts: string;
  resources: LearningResource[];
  tags: string[];
}

export interface LearningEntryInput {
  topicName: string;
  category: string;
  description: string;
  sectionType: LearningSectionType;
  priority: LearningPriority;
  reasonToLearn?: string;
  learningDate: string | null;
  plannedDate: string | null;
  completionDate?: string | null;
  notes: string;
  importantConcepts: string;
  resources: LearningResource[];
  tags: string[];
}

export interface LearningFilterOptions {
  sectionType: LearningSectionType;
  search: string;
  category: string;
  priority: LearningPriority | 'all';
  dateFilter: string;
  sortBy: LearningSortOption;
}

export interface LearningDashboardStats {
  totalLearned: number;
  totalWantToLearn: number;
  highPriorityCount: number;
  recentlyCompleted: LearningRecord[];
  recentlyAdded: LearningRecord[];
}

import type {
  LearningDashboardStats,
  LearningFilterOptions,
  LearningPriority,
  LearningRecord,
} from '../types/learning';
import { formatLocalDateISO } from './sleep.ts';

export const PREDEFINED_LEARNING_CATEGORIES: string[] = [
  'Programming',
  'Data Structures & Algorithms',
  'Machine Learning',
  'Artificial Intelligence',
  'Data Science',
  'Web Development',
  'App Development',
  'Computer Science Fundamentals',
  'Database Management',
  'Mathematics',
  'College / Academics',
  'Other',
];

export const PRIORITY_OPTIONS: { value: LearningPriority; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const PRIORITY_RANK: Record<LearningPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of raw.split(',')) {
    const cleaned = part.trim();
    if (!cleaned) {
      continue;
    }
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      tags.push(cleaned);
    }
  }

  return tags;
}

export function formatTagsInput(tags: string[]): string {
  return tags.join(', ');
}

export function getAvailableCategories(records: LearningRecord[]): string[] {
  const seen = new Set<string>(PREDEFINED_LEARNING_CATEGORIES);
  for (const rec of records) {
    const cat = rec.category.trim();
    if (cat) {
      seen.add(cat);
    }
  }
  return Array.from(seen);
}

export function transitionToLearned(
  record: LearningRecord,
  completionDateISO: string = formatLocalDateISO(new Date()),
): LearningRecord {
  const now = new Date().toISOString();
  return {
    ...record,
    sectionType: 'learned',
    completionDate: completionDateISO,
    learningDate: record.learningDate ?? completionDateISO,
    date: completionDateISO,
    updatedAt: now,
    syncStatus: 'local',
  };
}

export function transitionToWantToLearn(record: LearningRecord): LearningRecord {
  const now = new Date().toISOString();
  return {
    ...record,
    sectionType: 'want_to_learn',
    completionDate: null,
    date: record.plannedDate ?? record.createdAt.slice(0, 10),
    updatedAt: now,
    syncStatus: 'local',
  };
}

export function filterAndSortLearnings(
  records: LearningRecord[],
  options: LearningFilterOptions,
): LearningRecord[] {
  const query = options.search.trim().toLowerCase();

  const filtered = records.filter((rec) => {
    if (rec.sectionType !== options.sectionType) {
      return false;
    }

    if (
      options.category !== 'all' &&
      rec.category.toLowerCase() !== options.category.toLowerCase()
    ) {
      return false;
    }

    if (
      options.sectionType === 'want_to_learn' &&
      options.priority !== 'all' &&
      rec.priority !== options.priority
    ) {
      return false;
    }

    if (options.dateFilter) {
      if (options.sectionType === 'learned') {
        const matchesDate =
          rec.completionDate === options.dateFilter ||
          rec.learningDate === options.dateFilter;
        if (!matchesDate) {
          return false;
        }
      } else if (rec.plannedDate !== options.dateFilter) {
        return false;
      }
    }

    if (query) {
      const haystack = [
        rec.topicName,
        rec.description,
        rec.notes,
        rec.importantConcepts,
        rec.reasonToLearn ?? '',
        ...rec.tags,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  return filtered.sort((a, b) => {
    switch (options.sortBy) {
      case 'oldest':
        return a.createdAt.localeCompare(b.createdAt);
      case 'alphabetical':
        return a.topicName.localeCompare(b.topicName);
      case 'priority': {
        const diff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        if (diff !== 0) {
          return diff;
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      case 'recently_completed': {
        const aDate = a.completionDate ?? a.learningDate ?? a.updatedAt;
        const bDate = b.completionDate ?? b.learningDate ?? b.updatedAt;
        if (aDate !== bDate) {
          return bDate.localeCompare(aDate);
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      case 'newest':
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
}

export function calculateLearningDashboardStats(
  records: LearningRecord[],
): LearningDashboardStats {
  const learned = records.filter((r) => r.sectionType === 'learned');
  const wantToLearn = records.filter((r) => r.sectionType === 'want_to_learn');
  const highPriorityCount = wantToLearn.filter(
    (r) => r.priority === 'high',
  ).length;

  const recentlyCompleted = [...learned]
    .sort((a, b) => {
      const aKey = a.completionDate ?? a.learningDate ?? a.updatedAt;
      const bKey = b.completionDate ?? b.learningDate ?? b.updatedAt;
      if (aKey !== bKey) {
        return bKey.localeCompare(aKey);
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    })
    .slice(0, 3);

  const recentlyAdded = [...records]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  return {
    totalLearned: learned.length,
    totalWantToLearn: wantToLearn.length,
    highPriorityCount,
    recentlyCompleted,
    recentlyAdded,
  };
}

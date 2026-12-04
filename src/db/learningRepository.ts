import {
  calculateLearningDashboardStats,
  filterAndSortLearnings,
  isValidHttpUrl,
  transitionToLearned,
  transitionToWantToLearn,
} from '../lib/learning';
import { formatLocalDateISO } from '../lib/sleep';
import { generateId } from '../lib/uuid';
import type {
  LearningDashboardStats,
  LearningEntryInput,
  LearningFilterOptions,
  LearningRecord,
} from '../types/learning';
import { db, type LearningEntryRecord } from './dexie';

function isLearningRecord(record: LearningEntryRecord): record is LearningRecord {
  return 'entryType' in record && record.entryType === 'learning';
}

function validateLearningInput(input: LearningEntryInput): void {
  if (!input.topicName.trim()) {
    throw new Error('Topic name is required.');
  }
  if (!input.category.trim()) {
    throw new Error('Category is required.');
  }
  for (const res of input.resources) {
    if (!res.name.trim()) {
      throw new Error('Each resource link must have a name.');
    }
    if (!isValidHttpUrl(res.url)) {
      throw new Error(`Invalid resource URL: "${res.url}". Use http:// or https://.`);
    }
  }
}

export async function listLearningEntries(): Promise<LearningRecord[]> {
  const all = await db.learningEntries.toArray();
  return all
    .filter((entry): entry is LearningRecord => isLearningRecord(entry) && !entry.deletedAt)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listLearnedEntries(): Promise<LearningRecord[]> {
  const all = await listLearningEntries();
  return all.filter((entry) => entry.sectionType === 'learned');
}

export async function listWantToLearnEntries(): Promise<LearningRecord[]> {
  const all = await listLearningEntries();
  return all.filter((entry) => entry.sectionType === 'want_to_learn');
}

export async function searchAndFilterLearningEntries(
  options: LearningFilterOptions,
): Promise<LearningRecord[]> {
  const all = await listLearningEntries();
  return filterAndSortLearnings(all, options);
}

export async function getLearningDashboardStats(): Promise<LearningDashboardStats> {
  const all = await listLearningEntries();
  return calculateLearningDashboardStats(all);
}

export async function createLearningEntry(
  input: LearningEntryInput,
): Promise<LearningRecord> {
  validateLearningInput(input);

  const now = new Date().toISOString();
  const todayISO = formatLocalDateISO(new Date());
  const isLearned = input.sectionType === 'learned';

  const learningDate = isLearned ? (input.learningDate || todayISO) : input.learningDate;
  const completionDate = isLearned
    ? (input.completionDate ?? input.learningDate ?? todayISO)
    : null;
  const canonicalDate = isLearned
    ? (completionDate ?? learningDate ?? todayISO)
    : (input.plannedDate ?? todayISO);

  const record: LearningRecord = {
    id: generateId(),
    entryType: 'learning',
    date: canonicalDate,
    topicName: input.topicName.trim(),
    category: input.category.trim(),
    description: input.description.trim(),
    sectionType: input.sectionType,
    priority: input.priority,
    reasonToLearn: input.reasonToLearn?.trim() || undefined,
    learningDate,
    plannedDate: input.plannedDate || null,
    completionDate,
    notes: input.notes,
    importantConcepts: input.importantConcepts,
    resources: input.resources.map((r) => ({
      ...r,
      name: r.name.trim(),
      url: r.url.trim(),
      description: r.description?.trim() || undefined,
    })),
    tags: input.tags,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'local',
    deletedAt: null,
  };

  await db.learningEntries.put(record);
  return record;
}

export async function updateLearningEntry(
  id: string,
  input: LearningEntryInput,
): Promise<LearningRecord> {
  const existing = await db.learningEntries.get(id);
  if (!existing || !isLearningRecord(existing)) {
    throw new Error('Learning entry not found.');
  }

  validateLearningInput(input);

  const isLearned = input.sectionType === 'learned';
  const completionDate = isLearned
    ? (input.completionDate ?? existing.completionDate ?? input.learningDate ?? formatLocalDateISO(new Date()))
    : null;

  const updated: LearningRecord = {
    ...existing,
    topicName: input.topicName.trim(),
    category: input.category.trim(),
    description: input.description.trim(),
    sectionType: input.sectionType,
    priority: input.priority,
    reasonToLearn: input.reasonToLearn?.trim() || undefined,
    learningDate: input.learningDate || null,
    plannedDate: input.plannedDate || null,
    completionDate,
    date: isLearned
      ? (completionDate ?? input.learningDate ?? existing.date)
      : (input.plannedDate ?? existing.date),
    notes: input.notes,
    importantConcepts: input.importantConcepts,
    resources: input.resources.map((r) => ({
      ...r,
      name: r.name.trim(),
      url: r.url.trim(),
      description: r.description?.trim() || undefined,
    })),
    tags: input.tags,
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
  };

  await db.learningEntries.put(updated);
  return updated;
}

export async function moveLearningToLearned(
  id: string,
  completionDateISO?: string,
): Promise<LearningRecord> {
  const existing = await db.learningEntries.get(id);
  if (!existing || !isLearningRecord(existing)) {
    throw new Error('Learning entry not found.');
  }

  const moved = transitionToLearned(existing, completionDateISO);
  await db.learningEntries.put(moved);
  return moved;
}

export async function moveLearningToWantToLearn(
  id: string,
): Promise<LearningRecord> {
  const existing = await db.learningEntries.get(id);
  if (!existing || !isLearningRecord(existing)) {
    throw new Error('Learning entry not found.');
  }

  const moved = transitionToWantToLearn(existing);
  await db.learningEntries.put(moved);
  return moved;
}

export async function deleteLearningEntry(id: string): Promise<void> {
  await db.learningEntries.delete(id);
}

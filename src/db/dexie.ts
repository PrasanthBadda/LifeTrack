import Dexie, { type Table } from 'dexie';
import type {
  FoodLogRecord,
  NutritionSettingsRecord,
  PersonalFoodRecord,
  RecipeIngredientRecord,
  SavedRecipeRecord,
} from '../types/food';
import type { GymWorkoutRecord } from '../types/gym';
import type { LearningRecord } from '../types/learning';
import type { SleepRecord } from '../types/sleep';
import type {
  TaskRecord,
  TaskTransactionRecord,
  UserProgressRecord,
} from '../types/tasks';

export type SyncStatus = 'local' | 'pending' | 'synced';

/**
 * Base shape shared by all future life-tracking records so local-first
 * storage and future Supabase synchronization stay consistent across modules.
 */
export interface BaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
  deletedAt?: string | null;
}

export interface AppMetaRecord {
  key: string;
  value: string;
  updatedAt: string;
}

export interface SyncQueueRecord {
  id?: number;
  tableName: string;
  recordId: string;
  operation: 'upsert' | 'delete';
  queuedAt: string;
}

/**
 * Extensible module record placeholders.
 * Domain-specific fields will be added in future phases as each module is built.
 */
export interface ModuleEntryPlaceholder extends BaseRecord {
  date: string;
  payload: Record<string, unknown>;
}

export type WellbeingEntryRecord = SleepRecord | ModuleEntryPlaceholder;
export type GymEntryRecord = GymWorkoutRecord | ModuleEntryPlaceholder;
export type FoodEntryRecord = FoodLogRecord | ModuleEntryPlaceholder;
export type LearningEntryRecord = LearningRecord | ModuleEntryPlaceholder;

export class LifeTrackerDB extends Dexie {
  appMeta!: Table<AppMetaRecord, string>;
  syncQueue!: Table<SyncQueueRecord, number>;
  wellbeingEntries!: Table<WellbeingEntryRecord, string>;
  gymEntries!: Table<GymEntryRecord, string>;
  foodEntries!: Table<FoodEntryRecord, string>;
  foodItems!: Table<PersonalFoodRecord, string>;
  savedRecipes!: Table<SavedRecipeRecord, string>;
  recipeIngredients!: Table<RecipeIngredientRecord, string>;
  nutritionSettings!: Table<NutritionSettingsRecord, string>;
  learningEntries!: Table<LearningEntryRecord, string>;
  tasks!: Table<TaskRecord, string>;
  taskTransactions!: Table<TaskTransactionRecord, string>;
  userProgress!: Table<UserProgressRecord, string>;

  constructor() {
    super('lifeTrackerDB');

    this.version(1).stores({
      appMeta: '&key, updatedAt',
      syncQueue: '++id, tableName, recordId, queuedAt',
      wellbeingEntries: '&id, date, updatedAt, syncStatus',
      gymEntries: '&id, date, updatedAt, syncStatus',
      foodEntries: '&id, date, updatedAt, syncStatus',
      learningEntries: '&id, date, updatedAt, syncStatus',
    });

    this.version(2).stores({
      appMeta: '&key, updatedAt',
      syncQueue: '++id, tableName, recordId, queuedAt',
      wellbeingEntries:
        '&id, date, entryType, sleepDate, wakeDate, status, updatedAt, syncStatus',
      gymEntries: '&id, date, updatedAt, syncStatus',
      foodEntries: '&id, date, updatedAt, syncStatus',
      learningEntries: '&id, date, updatedAt, syncStatus',
    });

    this.version(3).stores({
      appMeta: '&key, updatedAt',
      syncQueue: '++id, tableName, recordId, queuedAt',
      wellbeingEntries:
        '&id, date, entryType, sleepDate, wakeDate, status, updatedAt, syncStatus',
      gymEntries: '&id, date, entryType, status, updatedAt, syncStatus',
      foodEntries: '&id, date, updatedAt, syncStatus',
      learningEntries: '&id, date, updatedAt, syncStatus',
    });

    this.version(4).stores({
      appMeta: '&key, updatedAt',
      syncQueue: '++id, tableName, recordId, queuedAt',
      wellbeingEntries:
        '&id, date, entryType, sleepDate, wakeDate, status, updatedAt, syncStatus',
      gymEntries: '&id, date, entryType, status, updatedAt, syncStatus',
      foodEntries:
        '&id, date, entryType, mealCategory, foodId, updatedAt, syncStatus',
      foodItems: '&id, name, category, preparationType, updatedAt, syncStatus',
      savedRecipes: '&id, name, category, updatedAt, syncStatus',
      recipeIngredients: '&id, recipeId, foodId, updatedAt, syncStatus',
      nutritionSettings: '&id, updatedAt, syncStatus',
      learningEntries: '&id, date, updatedAt, syncStatus',
    });

    this.version(5).stores({
      appMeta: '&key, updatedAt',
      syncQueue: '++id, tableName, recordId, queuedAt',
      wellbeingEntries:
        '&id, date, entryType, sleepDate, wakeDate, status, updatedAt, syncStatus',
      gymEntries: '&id, date, entryType, status, updatedAt, syncStatus',
      foodEntries:
        '&id, date, entryType, mealCategory, foodId, updatedAt, syncStatus',
      foodItems: '&id, name, category, preparationType, updatedAt, syncStatus',
      savedRecipes: '&id, name, category, updatedAt, syncStatus',
      recipeIngredients: '&id, recipeId, foodId, updatedAt, syncStatus',
      nutritionSettings: '&id, updatedAt, syncStatus',
      learningEntries:
        '&id, date, entryType, sectionType, category, priority, learningDate, completionDate, updatedAt, syncStatus',
    });

    this.version(6).stores({
      appMeta: '&key, updatedAt',
      syncQueue: '++id, tableName, recordId, queuedAt',
      wellbeingEntries:
        '&id, date, entryType, sleepDate, wakeDate, status, updatedAt, syncStatus',
      gymEntries: '&id, date, entryType, status, updatedAt, syncStatus',
      foodEntries:
        '&id, date, entryType, mealCategory, foodId, updatedAt, syncStatus',
      foodItems: '&id, name, category, preparationType, updatedAt, syncStatus',
      savedRecipes: '&id, name, category, updatedAt, syncStatus',
      recipeIngredients: '&id, recipeId, foodId, updatedAt, syncStatus',
      nutritionSettings: '&id, updatedAt, syncStatus',
      learningEntries:
        '&id, date, entryType, sectionType, category, priority, learningDate, completionDate, updatedAt, syncStatus',
      tasks:
        '&id, status, category, priority, deadlineDate, updatedAt, syncStatus',
      taskTransactions: '&id, taskId, type, timestamp, syncStatus',
      userProgress: '&id, updatedAt, syncStatus',
    });
  }
}

export const db = new LifeTrackerDB();

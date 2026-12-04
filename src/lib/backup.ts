export const BACKUP_FORMAT_ID = 'lifetrack-backup' as const;
export const BACKUP_FORMAT_VERSION = 1;
export const EXPECTED_DB_VERSION = 6;

export const BACKUP_TABLE_KEYS = [
  'wellbeingEntries',
  'gymEntries',
  'foodEntries',
  'foodItems',
  'savedRecipes',
  'recipeIngredients',
  'nutritionSettings',
  'learningEntries',
  'tasks',
  'taskTransactions',
  'userProgress',
  'appMeta',
  'syncQueue',
] as const;

export type BackupTableKey = (typeof BACKUP_TABLE_KEYS)[number];

export type BackupTablesPayload = Record<BackupTableKey, Record<string, unknown>[]>;

export interface LifeTrackBackupFile {
  format: typeof BACKUP_FORMAT_ID;
  formatVersion: number;
  appName: 'LifeTrack';
  dbVersion: number;
  exportedAt: string;
  tables: BackupTablesPayload;
}

export interface BackupSummary {
  exportedAt: string;
  dbVersion: number;
  wellbeingCount: number;
  gymCount: number;
  foodLogsCount: number;
  foodItemsCount: number;
  recipesCount: number;
  learningsCount: number;
  tasksCount: number;
  transactionsCount: number;
  totalRecords: number;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateRecordArray(
  tableKey: BackupTableKey,
  value: unknown,
): value is Record<string, unknown>[] {
  if (!Array.isArray(value)) {
    return false;
  }

  for (const item of value) {
    if (!isPlainObject(item)) {
      return false;
    }
    if (tableKey === 'appMeta') {
      if (typeof item.key !== 'string' || !item.key) {
        return false;
      }
    } else if (tableKey !== 'syncQueue') {
      if (typeof item.id !== 'string' || !item.id) {
        return false;
      }
    }
  }

  return true;
}

export function createBackupPayload(
  tables: BackupTablesPayload,
  exportedAt: string = new Date().toISOString(),
): LifeTrackBackupFile {
  return {
    format: BACKUP_FORMAT_ID,
    formatVersion: BACKUP_FORMAT_VERSION,
    appName: 'LifeTrack',
    dbVersion: EXPECTED_DB_VERSION,
    exportedAt,
    tables,
  };
}

export function buildBackupSummary(backup: LifeTrackBackupFile): BackupSummary {
  const { tables } = backup;
  const totalRecords = BACKUP_TABLE_KEYS.reduce(
    (sum, key) => sum + tables[key].length,
    0,
  );

  return {
    exportedAt: backup.exportedAt,
    dbVersion: backup.dbVersion,
    wellbeingCount: tables.wellbeingEntries.length,
    gymCount: tables.gymEntries.length,
    foodLogsCount: tables.foodEntries.length,
    foodItemsCount: tables.foodItems.length,
    recipesCount: tables.savedRecipes.length,
    learningsCount: tables.learningEntries.length,
    tasksCount: tables.tasks.length,
    transactionsCount: tables.taskTransactions.length,
    totalRecords,
  };
}

export function parseAndValidateBackup(rawJson: string): {
  valid: boolean;
  backup?: LifeTrackBackupFile;
  summary?: BackupSummary;
  error?: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      valid: false,
      error: 'The selected file is not valid JSON.',
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      valid: false,
      error: 'Invalid backup file structure.',
    };
  }

  if (parsed.format !== BACKUP_FORMAT_ID) {
    return {
      valid: false,
      error: 'This file is not a recognized LifeTrack backup.',
    };
  }

  if (
    typeof parsed.formatVersion !== 'number' ||
    parsed.formatVersion !== BACKUP_FORMAT_VERSION
  ) {
    return {
      valid: false,
      error: `Unsupported backup format version (${String(parsed.formatVersion)}).`,
    };
  }

  if (
    typeof parsed.dbVersion !== 'number' ||
    !Number.isInteger(parsed.dbVersion) ||
    parsed.dbVersion < 1 ||
    parsed.dbVersion > EXPECTED_DB_VERSION
  ) {
    return {
      valid: false,
      error: `Incompatible database version (${String(parsed.dbVersion)}).`,
    };
  }

  if (typeof parsed.exportedAt !== 'string' || !parsed.exportedAt) {
    return {
      valid: false,
      error: 'Backup timestamp is missing or invalid.',
    };
  }

  if (!isPlainObject(parsed.tables)) {
    return {
      valid: false,
      error: 'Backup data tables are missing.',
    };
  }

  const tablesRecord = parsed.tables;
  const validatedTables = {} as BackupTablesPayload;

  for (const key of BACKUP_TABLE_KEYS) {
    const rawTable = tablesRecord[key];
    if (!validateRecordArray(key, rawTable)) {
      return {
        valid: false,
        error: `Backup table "${key}" is missing or contains invalid records.`,
      };
    }
    validatedTables[key] = rawTable;
  }

  const backup: LifeTrackBackupFile = {
    format: BACKUP_FORMAT_ID,
    formatVersion: parsed.formatVersion,
    appName: 'LifeTrack',
    dbVersion: parsed.dbVersion,
    exportedAt: parsed.exportedAt,
    tables: validatedTables,
  };

  return {
    valid: true,
    backup,
    summary: buildBackupSummary(backup),
  };
}

export function buildBackupFilename(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `LifeTrack-backup-${year}-${month}-${day}.json`;
}

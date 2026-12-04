import { db } from './dexie';

export interface LocalDbStatus {
  ready: boolean;
  databaseName: string;
  lastCheckedAt: string | null;
  error?: string;
}

const HEALTH_META_KEY = 'foundation:last_health_check';

/**
 * Verifies that IndexedDB via Dexie can store, retrieve, and update records
 * locally without any network connection.
 */
export async function verifyLocalDatabase(): Promise<LocalDbStatus> {
  try {
    const now = new Date().toISOString();

    await db.appMeta.put({
      key: HEALTH_META_KEY,
      value: 'ok',
      updatedAt: now,
    });

    const record = await db.appMeta.get(HEALTH_META_KEY);
    if (!record || record.value !== 'ok') {
      return {
        ready: false,
        databaseName: db.name,
        lastCheckedAt: null,
        error: 'Failed to read back local IndexedDB record.',
      };
    }

    return {
      ready: true,
      databaseName: db.name,
      lastCheckedAt: record.updatedAt,
    };
  } catch (err) {
    return {
      ready: false,
      databaseName: db.name,
      lastCheckedAt: null,
      error: err instanceof Error ? err.message : 'Unknown IndexedDB error',
    };
  }
}

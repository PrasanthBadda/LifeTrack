import type { Table } from 'dexie';
import {
  BACKUP_TABLE_KEYS,
  buildBackupFilename,
  buildBackupSummary,
  createBackupPayload,
  type BackupSummary,
  type BackupTableKey,
  type BackupTablesPayload,
  type LifeTrackBackupFile,
} from '../lib/backup';
import { db, type LifeTrackerDB } from './dexie';

function getTableList(targetDb: LifeTrackerDB): Table[] {
  return BACKUP_TABLE_KEYS.map((key) => targetDb[key] as unknown as Table);
}

export async function exportLifeTrackBackup(
  targetDb: LifeTrackerDB = db,
): Promise<{ backup: LifeTrackBackupFile; summary: BackupSummary }> {
  const tables = await targetDb.transaction(
    'r',
    getTableList(targetDb),
    async () => {
      const payload = {} as BackupTablesPayload;
      for (const key of BACKUP_TABLE_KEYS) {
        const table = targetDb[key] as unknown as Table<Record<string, unknown>>;
        payload[key] = await table.toArray();
      }
      return payload;
    },
  );

  const backup = createBackupPayload(tables);
  return {
    backup,
    summary: buildBackupSummary(backup),
  };
}

export function downloadBackupJson(backup: LifeTrackBackupFile): string {
  const filename = buildBackupFilename();
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);

  return filename;
}

export async function restoreLifeTrackBackup(
  backup: LifeTrackBackupFile,
  targetDb: LifeTrackerDB = db,
): Promise<BackupSummary> {
  await targetDb.transaction('rw', getTableList(targetDb), async () => {
    for (const key of BACKUP_TABLE_KEYS) {
      const table = targetDb[key] as unknown as Table<Record<string, unknown>>;
      await table.clear();
      const rows = backup.tables[key as BackupTableKey];
      if (rows.length > 0) {
        await table.bulkPut(rows);
      }
    }
  });

  return buildBackupSummary(backup);
}

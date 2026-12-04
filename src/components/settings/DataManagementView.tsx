import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  Upload,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import {
  downloadBackupJson,
  exportLifeTrackBackup,
  restoreLifeTrackBackup,
} from '../../db/backupRepository';
import {
  parseAndValidateBackup,
  type BackupSummary,
  type LifeTrackBackupFile,
} from '../../lib/backup';
import { PwaInstallCard } from '../pwa/PwaInstallCard';

interface PendingRestore {
  filename: string;
  backup: LifeTrackBackupFile;
  summary: BackupSummary;
}

export function DataManagementView() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<PendingRestore | null>(
    null,
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleExport = async () => {
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const { backup, summary } = await exportLifeTrackBackup();
      const filename = downloadBackupJson(backup);
      setStatusMessage(
        `Exported ${summary.totalRecords} records to ${filename}.`,
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to export backup.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setPendingRestore(null);

    try {
      const text = await file.text();
      const result = parseAndValidateBackup(text);
      if (!result.valid || !result.backup || !result.summary) {
        setErrorMessage(result.error ?? 'Invalid LifeTrack backup file.');
        return;
      }

      setPendingRestore({
        filename: file.name,
        backup: result.backup,
        summary: result.summary,
      });
    } catch {
      setErrorMessage('Could not read the selected file.');
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore) {
      return;
    }

    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const summary = await restoreLifeTrackBackup(pendingRestore.backup);
      setPendingRestore(null);
      setStatusMessage(
        `Restored ${summary.totalRecords} records from ${pendingRestore.filename}.`,
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Restore failed. Existing data was not modified.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PwaInstallCard compact />

      <section
        aria-label="Data Management"
        className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-5"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-800/80 text-sky-400">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Data Management
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
              Back up all local LifeTrack data (Sleep, Gym, Food, My Learnings, My Tasks, Points, XP, and Settings) to a JSON file, or restore from a previous backup.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleExport()}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            Export Data (JSON)
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-xs font-semibold text-slate-100 transition-colors hover:bg-slate-700 disabled:opacity-60"
          >
            <Upload className="h-4 w-4 text-sky-400" />
            Import Data (Restore)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
            aria-label="Select LifeTrack backup JSON file"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {statusMessage && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {pendingRestore && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <h3 className="text-sm font-semibold text-amber-200">
                  Confirm Full Restore
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-amber-100/90">
                  Restoring <strong>{pendingRestore.filename}</strong> will{' '}
                  <strong>replace all existing local records</strong> in LifeTrack. Export a backup of your current data first if you want to keep it.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs sm:grid-cols-4">
              <div>
                <span className="text-slate-400">Sleep</span>
                <p className="font-semibold text-slate-100">
                  {pendingRestore.summary.wellbeingCount}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Gym</span>
                <p className="font-semibold text-slate-100">
                  {pendingRestore.summary.gymCount}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Foods &amp; Logs</span>
                <p className="font-semibold text-slate-100">
                  {pendingRestore.summary.foodItemsCount +
                    pendingRestore.summary.foodLogsCount}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Learnings</span>
                <p className="font-semibold text-slate-100">
                  {pendingRestore.summary.learningsCount}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Tasks</span>
                <p className="font-semibold text-slate-100">
                  {pendingRestore.summary.tasksCount}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Transactions</span>
                <p className="font-semibold text-slate-100">
                  {pendingRestore.summary.transactionsCount}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Total Records</span>
                <p className="font-semibold text-sky-300">
                  {pendingRestore.summary.totalRecords}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Exported</span>
                <p className="truncate font-semibold text-slate-200">
                  {new Date(pendingRestore.summary.exportedAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setPendingRestore(null)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirmRestore()}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60"
              >
                {busy ? 'Restoring...' : 'Confirm Restore'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

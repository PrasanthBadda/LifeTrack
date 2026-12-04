import { Calendar, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  formatDisplayDate,
  formatDisplayTime,
  formatDuration,
} from '../../lib/sleep';
import type { SleepRecord } from '../../types/sleep';

interface SleepHistoryListProps {
  records: SleepRecord[];
  onEdit: (record: SleepRecord) => void;
  onDelete: (id: string) => Promise<void>;
}

export function SleepHistoryList({
  records,
  onEdit,
  onDelete,
}: SleepHistoryListProps) {
  const [filterDate, setFilterDate] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredRecords = filterDate
    ? records.filter(
        (record) =>
          record.sleepDate === filterDate ||
          record.wakeDate === filterDate ||
          record.date === filterDate,
      )
    : records;

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-label="Sleep history"
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Sleep History</h2>
          <p className="text-xs text-slate-400">
            {filteredRecords.length}{' '}
            {filteredRecords.length === 1 ? 'record' : 'records'}
            {filterDate ? ` matching ${formatDisplayDate(filterDate)}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="date"
              aria-label="Filter sleep records by date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 py-1.5 pr-2.5 pl-8 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
          {filterDate && (
            <button
              type="button"
              onClick={() => setFilterDate('')}
              className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
            >
              Show all
            </button>
          )}
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-4 py-8 text-center text-xs text-slate-400">
          {filterDate
            ? 'No sleep records found for this date.'
            : 'No sleep records saved yet. Log your first sleep entry to get started.'}
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {filteredRecords.map((record) => {
            const isConfirming = confirmDeleteId === record.id;
            const isIncomplete = record.status === 'incomplete';

            return (
              <li
                key={record.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 transition-colors hover:border-slate-700/80"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-100">
                        {formatDisplayDate(record.sleepDate)}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          isIncomplete
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                            : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        }`}
                      >
                        {isIncomplete
                          ? 'Incomplete'
                          : formatDuration(record.durationMinutes)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>
                        Bed: <strong className="text-slate-200">{formatDisplayTime(record.bedtime)}</strong>
                      </span>
                      <span>
                        Wake:{' '}
                        <strong className="text-slate-200">
                          {record.wakeDate && record.wakeTime
                            ? `${formatDisplayTime(record.wakeTime)} (${formatDisplayDate(record.wakeDate)})`
                            : 'Pending'}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {!isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit(record)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            isIncomplete
                              ? 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                              : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-slate-100'
                          }`}
                        >
                          {isIncomplete ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Complete
                            </>
                          ) : (
                            <>
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(record.id)}
                          aria-label="Delete sleep record"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-rose-300">Delete?</span>
                        <button
                          type="button"
                          disabled={deletingId === record.id}
                          onClick={() => handleConfirmDelete(record.id)}
                          className="rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-400 disabled:opacity-60"
                        >
                          {deletingId === record.id ? '...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

import { History } from 'lucide-react';
import type { TaskTransactionRecord } from '../../types/tasks';

interface TaskTransactionHistoryProps {
  transactions: TaskTransactionRecord[];
}

function formatISTTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat(undefined, {
    timeZone: 'Asia/Kolkata',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function TaskTransactionHistory({
  transactions,
}: TaskTransactionHistoryProps) {
  return (
    <section
      aria-label="Points and XP history"
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
    >
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-sky-400" />
        <h2 className="text-sm font-semibold text-slate-100">
          Points &amp; XP History
        </h2>
      </div>

      {transactions.length === 0 ? (
        <p className="mt-3 text-xs text-slate-400">
          No points or XP transactions yet. Complete tasks to build your history.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {transactions.map((tx) => (
            <li
              key={tx.id}
              className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      tx.type === 'reward'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : tx.type === 'penalty'
                          ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                          : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    {tx.type === 'completed_late' ? 'Completed Late' : tx.type}
                  </span>
                  <span className="truncate font-semibold text-slate-100">
                    {tx.taskTitleSnapshot}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {tx.reason} · {formatISTTimestamp(tx.timestamp)} IST
                </p>
              </div>

              <div className="flex items-center gap-3 self-end font-semibold sm:self-center">
                <span
                  className={
                    tx.pointsDelta > 0
                      ? 'text-emerald-300'
                      : tx.pointsDelta < 0
                        ? 'text-rose-400'
                        : 'text-slate-400'
                  }
                >
                  {tx.pointsDelta > 0
                    ? `+${tx.pointsDelta} pts`
                    : `${tx.pointsDelta} pts`}
                </span>
                <span className="text-sky-300">
                  {tx.xpDelta > 0 ? `+${tx.xpDelta} XP` : '0 XP'}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

import { CheckCircle2, Clock, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatISTDeadline } from '../../lib/tasks';
import type { TaskPriority, TaskRecord, TaskStatus } from '../../types/tasks';

interface TaskCardProps {
  task: TaskRecord;
  onComplete: (id: string) => Promise<void>;
  onEdit: (task: TaskRecord) => void;
  onDelete: (id: string) => Promise<void>;
}

const STATUS_BADGE: Record<TaskStatus, { label: string; style: string }> = {
  pending: {
    label: 'Pending',
    style: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  },
  completed: {
    label: 'Completed',
    style: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  overdue: {
    label: 'Overdue',
    style: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
  completed_late: {
    label: 'Completed Late',
    style: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
};

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  high: 'border-slate-600 bg-slate-800 text-rose-300',
  medium: 'border-slate-700 bg-slate-800 text-amber-300',
  low: 'border-slate-700 bg-slate-900 text-slate-400',
};

export function TaskCard({ task, onComplete, onEdit, onDelete }: TaskCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const canComplete = task.status === 'pending' || task.status === 'overdue';
  const badge = STATUS_BADGE[task.status];

  const handleAction = async (fn: (id: string) => Promise<void>) => {
    setBusy(true);
    try {
      await fn(task.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 transition-colors hover:border-slate-700/80">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`text-sm font-semibold ${
                canComplete ? 'text-slate-100' : 'text-slate-400 line-through'
              }`}
            >
              {task.title}
            </h3>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.style}`}
            >
              {badge.label}
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${PRIORITY_STYLE[task.priority]}`}
            >
              {task.priority}
            </span>
            <span className="rounded-full border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-400">
              {task.category}
            </span>
          </div>

          {task.description && (
            <p className="text-xs leading-relaxed text-slate-400">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-slate-500" />
              {formatISTDeadline(task.deadlineDate, task.deadlineTime)}
            </span>
            <span className="text-emerald-400">+{task.rewardPoints} pts / XP</span>
            <span className="text-rose-400">-{task.penaltyPoints} pts penalty</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-start">
          {canComplete && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleAction(onComplete)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                task.status === 'overdue'
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {task.status === 'overdue' ? 'Complete Late' : 'Complete'}
            </button>
          )}

          {!confirmDelete ? (
            <>
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label="Edit task"
                className="rounded-xl border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label="Delete task"
                className="rounded-xl border border-slate-700 bg-slate-800 p-1.5 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setConfirmDelete(false);
                  void handleAction(onDelete);
                }}
                className="rounded-lg bg-rose-500 px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

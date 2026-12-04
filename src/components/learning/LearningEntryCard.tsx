import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { formatDisplayDate } from '../../lib/sleep';
import type { LearningPriority, LearningRecord } from '../../types/learning';

interface LearningEntryCardProps {
  record: LearningRecord;
  onEdit: (record: LearningRecord) => void;
  onDelete: (id: string) => Promise<void>;
  onMarkDone: (id: string) => Promise<void>;
  onMoveBack: (id: string) => Promise<void>;
}

const PRIORITY_STYLES: Record<LearningPriority, string> = {
  high: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  low: 'border-slate-700 bg-slate-800 text-slate-300',
};

export function LearningEntryCard({
  record,
  onEdit,
  onDelete,
  onMarkDone,
  onMoveBack,
}: LearningEntryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const isLearned = record.sectionType === 'learned';
  const hasDetails =
    Boolean(record.notes.trim()) ||
    Boolean(record.importantConcepts.trim()) ||
    Boolean(record.reasonToLearn?.trim()) ||
    record.resources.length > 0;

  const handleTransition = async (fn: (id: string) => Promise<void>) => {
    setBusy(true);
    try {
      await fn(record.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 transition-colors hover:border-slate-700/80">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-100">
              {record.topicName}
            </h3>
            <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
              {record.category}
            </span>
            {!isLearned && (
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${PRIORITY_STYLES[record.priority]}`}
              >
                {record.priority} priority
              </span>
            )}
          </div>

          {record.description && (
            <p className="text-xs leading-relaxed text-slate-400">
              {record.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
            {isLearned ? (
              <span>
                Completed:{' '}
                <strong className="text-slate-300">
                  {formatDisplayDate(record.completionDate ?? record.learningDate)}
                </strong>
              </span>
            ) : (
              record.plannedDate && (
                <span>
                  Planned:{' '}
                  <strong className="text-slate-300">
                    {formatDisplayDate(record.plannedDate)}
                  </strong>
                </span>
              )
            )}
            {record.resources.length > 0 && (
              <span>
                {record.resources.length}{' '}
                {record.resources.length === 1 ? 'resource' : 'resources'}
              </span>
            )}
          </div>

          {record.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {record.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-800 bg-slate-950/70 px-2 py-0.5 text-[11px] text-sky-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-start">
          {!isLearned ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleTransition(onMarkDone)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Done
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleTransition(onMoveBack)}
              title="Move back to Want to Learn"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 disabled:opacity-60"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Move back
            </button>
          )}

          {hasDetails && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
            >
              {expanded ? (
                <>
                  Hide
                  <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Details
                  <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}

          {!confirmDelete ? (
            <>
              <button
                type="button"
                onClick={() => onEdit(record)}
                aria-label="Edit learning entry"
                className="rounded-xl border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label="Delete learning entry"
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
                  void handleTransition(onDelete);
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

      {/* Expandable Notes, Concepts & Resources */}
      {expanded && hasDetails && (
        <div className="mt-4 space-y-3 border-t border-slate-800 pt-3 text-xs">
          {record.reasonToLearn && (
            <div>
              <p className="font-semibold text-slate-300">Why I want to learn this</p>
              <p className="mt-1 text-slate-400">{record.reasonToLearn}</p>
            </div>
          )}

          {record.importantConcepts && (
            <div>
              <p className="font-semibold text-slate-300">Important Concepts</p>
              <p className="mt-1 text-slate-400">{record.importantConcepts}</p>
            </div>
          )}

          {record.notes && (
            <div>
              <p className="font-semibold text-slate-300">Notes</p>
              <p className="mt-1 whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950/60 p-3 leading-relaxed text-slate-300">
                {record.notes}
              </p>
            </div>
          )}

          {record.resources.length > 0 && (
            <div>
              <p className="font-semibold text-slate-300">Resources</p>
              <ul className="mt-1.5 space-y-1.5">
                {record.resources.map((res) => (
                  <li
                    key={res.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-sky-400 hover:text-sky-300 hover:underline"
                      >
                        <span>{res.name}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                      {res.description && (
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {res.description}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

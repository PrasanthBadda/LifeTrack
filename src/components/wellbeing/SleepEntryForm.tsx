import { AlertCircle, CheckCircle2, Clock, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  formatDuration,
  formatLocalDateISO,
  formatLocalTimeHHMM,
  validateSleepInput,
} from '../../lib/sleep';
import type { SleepEntryInput, SleepRecord } from '../../types/sleep';

interface SleepEntryFormProps {
  editingRecord: SleepRecord | null;
  onSave: (input: SleepEntryInput, editingId?: string) => Promise<void>;
  onCancelEdit: () => void;
}

function getInitialFormState(editingRecord: SleepRecord | null): SleepEntryInput {
  const now = new Date();
  if (!editingRecord) {
    return {
      sleepDate: formatLocalDateISO(now),
      bedtime: formatLocalTimeHHMM(now),
      wakeDate: '',
      wakeTime: '',
    };
  }
  return {
    sleepDate: editingRecord.sleepDate,
    bedtime: editingRecord.bedtime,
    wakeDate: editingRecord.wakeDate ?? formatLocalDateISO(now),
    wakeTime: editingRecord.wakeTime ?? formatLocalTimeHHMM(now),
  };
}

export function SleepEntryForm({
  editingRecord,
  onSave,
  onCancelEdit,
}: SleepEntryFormProps) {
  const [form, setForm] = useState<SleepEntryInput>(() =>
    getInitialFormState(editingRecord),
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isCompleting = editingRecord?.status === 'incomplete';
  const isEditing = Boolean(editingRecord);

  useEffect(() => {
    if (!successMessage) {
      return;
    }
    const timer = window.setTimeout(() => setSuccessMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const preview = validateSleepInput(form);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const validation = validateSleepInput(form);
    if (!validation.valid) {
      setErrorMessage(validation.error ?? 'Please check your sleep entry.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(form, editingRecord?.id);
      if (editingRecord) {
        setSuccessMessage(
          validation.status === 'complete'
            ? 'Sleep record updated.'
            : 'Incomplete sleep entry updated.',
        );
        onCancelEdit();
      } else {
        setSuccessMessage(
          validation.status === 'complete'
            ? `Sleep logged (${formatDuration(validation.durationMinutes)}).`
            : 'Bedtime saved. You can add your wake-up time later.',
        );
        setForm(getInitialFormState(null));
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save sleep entry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUseNowForWake = () => {
    const now = new Date();
    setForm((prev) => ({
      ...prev,
      wakeDate: formatLocalDateISO(now),
      wakeTime: formatLocalTimeHHMM(now),
    }));
    setErrorMessage(null);
  };

  const handleClearWake = () => {
    setForm((prev) => ({
      ...prev,
      wakeDate: '',
      wakeTime: '',
    }));
    setErrorMessage(null);
  };

  return (
    <section
      aria-label={isEditing ? 'Edit sleep entry' : 'Log sleep'}
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            {isCompleting
              ? 'Complete Sleep Entry'
              : isEditing
                ? 'Edit Sleep Entry'
                : 'Log Sleep'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {isCompleting
              ? 'Add your wake-up date and time to calculate total sleep.'
              : 'Leave wake-up fields blank to save an incomplete bedtime entry.'}
          </p>
        </div>

        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-slate-100"
          >
            <X className="h-3.5 w-3.5" />
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sleep-date"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Moon className="h-3.5 w-3.5 text-sky-400" />
              Sleep date
            </label>
            <input
              id="sleep-date"
              type="date"
              required
              value={form.sleepDate}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, sleepDate: e.target.value }));
                setErrorMessage(null);
              }}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 transition-colors focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="bedtime"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
            >
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              Bedtime
            </label>
            <input
              id="bedtime"
              type="time"
              required
              value={form.bedtime}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, bedtime: e.target.value }));
                setErrorMessage(null);
              }}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 transition-colors focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-800/80 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Wake-up (optional for bedtime-only entry)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUseNowForWake}
                className="text-xs font-medium text-sky-400 hover:text-sky-300"
              >
                Use now
              </button>
              {(form.wakeDate || form.wakeTime) && (
                <button
                  type="button"
                  onClick={handleClearWake}
                  className="text-xs font-medium text-slate-400 hover:text-slate-200"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wake-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
              >
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                Wake-up date
              </label>
              <input
                id="wake-date"
                type="date"
                value={form.wakeDate}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, wakeDate: e.target.value }));
                  setErrorMessage(null);
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 transition-colors focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="wake-time"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-300"
              >
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                Wake-up time
              </label>
              <input
                id="wake-time"
                type="time"
                value={form.wakeTime}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, wakeTime: e.target.value }));
                  setErrorMessage(null);
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 transition-colors focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Live duration / status preview */}
        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs">
          <span className="text-slate-400">Calculated duration</span>
          {preview.valid && preview.status === 'complete' ? (
            <span className="font-semibold text-sky-300">
              {formatDuration(preview.durationMinutes)}
            </span>
          ) : preview.valid && preview.status === 'incomplete' ? (
            <span className="font-medium text-amber-300">
              Incomplete (bedtime only)
            </span>
          ) : (
            <span className="font-medium text-rose-400">Check times</span>
          )}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? 'Saving...'
            : isCompleting
              ? 'Save Wake-up & Complete'
              : isEditing
                ? 'Save Changes'
                : preview.status === 'incomplete'
                  ? 'Save Bedtime (Incomplete)'
                  : 'Save Sleep Entry'}
        </button>
      </form>
    </section>
  );
}

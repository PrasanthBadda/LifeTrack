import { AlertCircle, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  getTodayISTDateISO,
  PREDEFINED_TASK_CATEGORIES,
  TASK_PRIORITY_OPTIONS,
} from '../../lib/tasks';
import type { TaskInput, TaskPriority, TaskRecord } from '../../types/tasks';

interface TaskFormPanelProps {
  editingTask: TaskRecord | null;
  availableCategories: string[];
  onSave: (input: TaskInput, editingId?: string) => Promise<void>;
  onCancel: () => void;
}

const CUSTOM_CATEGORY_OPTION = '__custom__';

export function TaskFormPanel({
  editingTask,
  availableCategories,
  onSave,
  onCancel,
}: TaskFormPanelProps) {
  const initialCategory =
    editingTask?.category ?? PREDEFINED_TASK_CATEGORIES[0];
  const isKnown = availableCategories.includes(initialCategory);

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [description, setDescription] = useState(editingTask?.description ?? '');
  const [selectedCategory, setSelectedCategory] = useState(
    isKnown ? initialCategory : CUSTOM_CATEGORY_OPTION,
  );
  const [customCategory, setCustomCategory] = useState(
    isKnown ? '' : initialCategory,
  );
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? 'medium',
  );
  const [deadlineDate, setDeadlineDate] = useState(
    () => editingTask?.deadlineDate ?? getTodayISTDateISO(),
  );
  const [deadlineTime, setDeadlineTime] = useState(
    editingTask?.deadlineTime ?? '',
  );
  const [rewardPoints, setRewardPoints] = useState(
    String(editingTask?.rewardPoints ?? 25),
  );
  const [penaltyPoints, setPenaltyPoints] = useState(
    String(editingTask?.penaltyPoints ?? 15),
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const category =
      selectedCategory === CUSTOM_CATEGORY_OPTION
        ? customCategory.trim()
        : selectedCategory;

    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    if (!category) {
      setError('Please select or enter a category.');
      return;
    }
    if (!deadlineDate) {
      setError('Deadline date is required.');
      return;
    }

    const reward = Number(rewardPoints);
    const penalty = Number(penaltyPoints);
    if (!Number.isFinite(reward) || reward < 0) {
      setError('Reward points must be zero or positive.');
      return;
    }
    if (!Number.isFinite(penalty) || penalty < 0) {
      setError('Penalty points must be zero or positive.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          category,
          priority,
          deadlineDate,
          deadlineTime: deadlineTime.trim() || null,
          rewardPoints: Math.round(reward),
          penaltyPoints: Math.round(penalty),
        },
        editingTask?.id,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-sm space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            {editingTask ? 'Edit Task' : 'Create Task'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Deadlines use Asia/Kolkata (IST). Leave time blank for 11:59 PM IST.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close task form"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Task title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Finish Algorithms assignment"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Description (optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details or checklist notes"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Category *
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
            <option value={CUSTOM_CATEGORY_OPTION}>Custom category...</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
          >
            {TASK_PRIORITY_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {selectedCategory === CUSTOM_CATEGORY_OPTION && (
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Custom category *
            </label>
            <input
              type="text"
              required
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="e.g. Finance, Errands"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500"
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Deadline date (IST) *
          </label>
          <input
            type="date"
            required
            value={deadlineDate}
            onChange={(e) => setDeadlineDate(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Deadline time (IST, optional)
          </label>
          <div className="flex gap-2">
            <input
              type="time"
              value={deadlineTime}
              onChange={(e) => setDeadlineTime(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
            />
            {deadlineTime && (
              <button
                type="button"
                onClick={() => setDeadlineTime('')}
                className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-300"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Completion reward (points &amp; XP)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            required
            value={rewardPoints}
            onChange={(e) => setRewardPoints(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Missed-deadline penalty (points)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            required
            value={penaltyPoints}
            onChange={(e) => setPenaltyPoints(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
        >
          {submitting
            ? 'Saving...'
            : editingTask
              ? 'Save Changes'
              : 'Create Task'}
        </button>
      </div>
    </form>
  );
}

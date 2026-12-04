import { AlertCircle, Link as LinkIcon, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  formatTagsInput,
  isValidHttpUrl,
  parseTagsInput,
  PREDEFINED_LEARNING_CATEGORIES,
  PRIORITY_OPTIONS,
} from '../../lib/learning';
import { formatLocalDateISO } from '../../lib/sleep';
import { generateId } from '../../lib/uuid';
import type {
  LearningEntryInput,
  LearningPriority,
  LearningRecord,
  LearningResource,
  LearningSectionType,
} from '../../types/learning';

interface LearningEntryFormPanelProps {
  sectionType: LearningSectionType;
  editingRecord: LearningRecord | null;
  availableCategories: string[];
  onSave: (input: LearningEntryInput, editingId?: string) => Promise<void>;
  onCancel: () => void;
}

const CUSTOM_CATEGORY_OPTION = '__custom__';

export function LearningEntryFormPanel({
  sectionType,
  editingRecord,
  availableCategories,
  onSave,
  onCancel,
}: LearningEntryFormPanelProps) {
  const effectiveSection = editingRecord?.sectionType ?? sectionType;
  const isLearned = effectiveSection === 'learned';

  const initialCategory = editingRecord?.category ?? PREDEFINED_LEARNING_CATEGORIES[0];
  const isKnownCategory = availableCategories.includes(initialCategory);

  const [topicName, setTopicName] = useState(editingRecord?.topicName ?? '');
  const [selectedCategory, setSelectedCategory] = useState(
    isKnownCategory ? initialCategory : CUSTOM_CATEGORY_OPTION,
  );
  const [customCategory, setCustomCategory] = useState(
    isKnownCategory ? '' : initialCategory,
  );
  const [description, setDescription] = useState(editingRecord?.description ?? '');
  const [priority, setPriority] = useState<LearningPriority>(
    editingRecord?.priority ?? 'medium',
  );
  const [reasonToLearn, setReasonToLearn] = useState(
    editingRecord?.reasonToLearn ?? '',
  );
  const [learningDate, setLearningDate] = useState(() =>
    editingRecord?.learningDate ?? (isLearned ? formatLocalDateISO(new Date()) : ''),
  );
  const [plannedDate, setPlannedDate] = useState(
    editingRecord?.plannedDate ?? '',
  );
  const [importantConcepts, setImportantConcepts] = useState(
    editingRecord?.importantConcepts ?? '',
  );
  const [notes, setNotes] = useState(editingRecord?.notes ?? '');
  const [tagsRaw, setTagsRaw] = useState(() =>
    editingRecord ? formatTagsInput(editingRecord.tags) : '',
  );
  const [resources, setResources] = useState<LearningResource[]>(
    editingRecord?.resources ?? [],
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAddResource = () => {
    setResources((prev) => [
      ...prev,
      { id: generateId(), name: '', url: '', description: '' },
    ]);
  };

  const handleUpdateResource = (
    id: string,
    patch: Partial<LearningResource>,
  ) => {
    setResources((prev) =>
      prev.map((res) => (res.id === id ? { ...res, ...patch } : res)),
    );
  };

  const handleRemoveResource = (id: string) => {
    setResources((prev) => prev.filter((res) => res.id !== id));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const category =
      selectedCategory === CUSTOM_CATEGORY_OPTION
        ? customCategory.trim()
        : selectedCategory;

    if (!topicName.trim()) {
      setError('Topic name is required.');
      return;
    }
    if (!category) {
      setError('Please select or enter a category.');
      return;
    }

    for (const res of resources) {
      if (!res.name.trim()) {
        setError('Each resource link needs a name.');
        return;
      }
      if (!isValidHttpUrl(res.url)) {
        setError(`"${res.url || 'Empty URL'}" is not a valid http:// or https:// URL.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          topicName: topicName.trim(),
          category,
          description: description.trim(),
          sectionType: effectiveSection,
          priority,
          reasonToLearn: reasonToLearn.trim() || undefined,
          learningDate: isLearned ? learningDate || null : editingRecord?.learningDate ?? null,
          plannedDate: !isLearned ? plannedDate || null : editingRecord?.plannedDate ?? null,
          completionDate: isLearned
            ? (editingRecord?.completionDate ?? (learningDate || formatLocalDateISO(new Date())))
            : null,
          notes,
          importantConcepts,
          resources: resources.map((r) => ({
            id: r.id,
            name: r.name.trim(),
            url: r.url.trim(),
            description: r.description?.trim() || undefined,
          })),
          tags: parseTagsInput(tagsRaw),
        },
        editingRecord?.id,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save learning entry.');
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
            {editingRecord
              ? 'Edit Learning Topic'
              : isLearned
                ? 'Add to Learned'
                : 'Add to Want to Learn'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            {isLearned
              ? 'Record a topic or skill you have learned along with notes and resources.'
              : 'Plan a future topic, set priority, and attach resources.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close form"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Topic name *
          </label>
          <input
            type="text"
            required
            value={topicName}
            onChange={(e) => setTopicName(e.target.value)}
            placeholder={
              isLearned
                ? 'e.g. Binary Search Trees, Python Basics'
                : 'e.g. React.js, System Design, Docker'
            }
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Category *
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
            <option value={CUSTOM_CATEGORY_OPTION}>Custom category...</option>
          </select>
        </div>

        {selectedCategory === CUSTOM_CATEGORY_OPTION ? (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Custom category *
            </label>
            <input
              type="text"
              required
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="e.g. Cybersecurity, UI Design"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
        ) : isLearned ? (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Learning / Completion date
            </label>
            <input
              type="date"
              value={learningDate}
              onChange={(e) => setLearningDate(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as LearningPriority)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedCategory === CUSTOM_CATEGORY_OPTION && isLearned && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Learning / Completion date
            </label>
            <input
              type="date"
              value={learningDate}
              onChange={(e) => setLearningDate(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
            />
          </div>
        )}

        {selectedCategory === CUSTOM_CATEGORY_OPTION && !isLearned && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as LearningPriority)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
            >
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {!isLearned && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Planned learning date (optional)
            </label>
            <input
              type="date"
              value={plannedDate}
              onChange={(e) => setPlannedDate(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
            />
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief overview of what this topic covers"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        {!isLearned && (
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Why I want to learn it (optional)
            </label>
            <input
              type="text"
              value={reasonToLearn}
              onChange={(e) => setReasonToLearn(e.target.value)}
              placeholder="e.g. Needed for building full-stack web apps"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
        )}

        {isLearned && (
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Important concepts learned (optional)
            </label>
            <input
              type="text"
              value={importantConcepts}
              onChange={(e) => setImportantConcepts(e.target.value)}
              placeholder="e.g. Recursion, tree traversal, balancing, time complexity"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Notes
          </label>
          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Record definitions, algorithms, tricky points, or key takeaways..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="e.g. algorithms, trees, interview-prep"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Resource links */}
      <div className="space-y-2.5 border-t border-slate-800 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-300 uppercase">
            <LinkIcon className="h-3.5 w-3.5 text-sky-400" />
            <span>Resource Links</span>
          </div>
          <button
            type="button"
            onClick={handleAddResource}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Link
          </button>
        </div>

        {resources.map((res) => (
          <div
            key={res.id}
            className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
          >
            <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr_2.25rem]">
              <input
                type="text"
                placeholder="Resource name *"
                value={res.name}
                onChange={(e) =>
                  handleUpdateResource(res.id, { name: e.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 placeholder:text-slate-500"
              />
              <input
                type="url"
                placeholder="https://..."
                value={res.url}
                onChange={(e) =>
                  handleUpdateResource(res.id, { url: e.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => handleRemoveResource(res.id)}
                aria-label="Remove resource link"
                className="flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              placeholder="Optional description (e.g. Official docs, YouTube playlist)"
              value={res.description ?? ''}
              onChange={(e) =>
                handleUpdateResource(res.id, { description: e.target.value })
              }
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 placeholder:text-slate-500"
            />
          </div>
        ))}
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
            : editingRecord
              ? 'Save Changes'
              : isLearned
                ? 'Save to Learned'
                : 'Save to Want to Learn'}
        </button>
      </div>
    </form>
  );
}

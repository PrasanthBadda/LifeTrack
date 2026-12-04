import { Plus, Search, X } from 'lucide-react';
import { useState } from 'react';
import { normalizeExerciseName } from '../../lib/gym';
import type { ExerciseCatalogItem } from '../../types/gym';

interface ExercisePickerProps {
  catalog: ExerciseCatalogItem[];
  onAddExercise: (name: string, isBodyweight: boolean) => void;
}

export function ExercisePicker({ catalog, onAddExercise }: ExercisePickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [customBodyweight, setCustomBodyweight] = useState(false);

  const normalizedQuery = normalizeExerciseName(query);
  const filtered = normalizedQuery
    ? catalog.filter((item) =>
        normalizeExerciseName(item.name).includes(normalizedQuery),
      )
    : catalog.slice(0, 8);

  const exactMatch = catalog.some(
    (item) => normalizeExerciseName(item.name) === normalizedQuery,
  );

  const handleSelect = (name: string, isBodyweight: boolean) => {
    onAddExercise(name.trim(), isBodyweight);
    setQuery('');
    setCustomBodyweight(false);
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-sky-500/40 bg-sky-500/10 px-4 py-3 text-sm font-semibold text-sky-300 transition-colors hover:border-sky-400/60 hover:bg-sky-500/15 active:scale-[0.99]"
      >
        <Plus className="h-4.5 w-4.5" />
        Add Exercise
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-100">Add Exercise</h3>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setQuery('');
          }}
          aria-label="Close exercise picker"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="relative mt-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search or enter custom exercise..."
          className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none"
        />
      </div>

      {query.trim().length > 0 && !exactMatch && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3">
          <label className="flex items-center gap-2 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={customBodyweight}
              onChange={(e) => setCustomBodyweight(e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-sky-500 focus:ring-sky-500"
            />
            Bodyweight exercise
          </label>
          <button
            type="button"
            onClick={() => handleSelect(query, customBodyweight)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            <Plus className="h-3.5 w-3.5" />
            Add &ldquo;{query.trim()}&rdquo;
          </button>
        </div>
      )}

      <div className="mt-3 max-h-56 space-y-1 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="py-3 text-center text-xs text-slate-500">
            No matching presets. Use the button above to add it as a custom exercise.
          </p>
        ) : (
          filtered.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => handleSelect(item.name, item.isBodyweight)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-slate-200 transition-colors hover:bg-slate-800 active:bg-slate-800"
            >
              <span className="font-medium">{item.name}</span>
              <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-400">
                {item.isBodyweight ? 'Bodyweight' : 'Weighted'}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

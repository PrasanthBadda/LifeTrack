import { AlertCircle, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { PersonalFoodInput } from '../../db/foodRepository';
import {
  FOOD_CATEGORIES,
  FOOD_UNITS,
  NUTRIENT_META,
  PREPARATION_TYPES,
} from '../../lib/food';
import type {
  FoodCategory,
  FoodUnit,
  NutrientValues,
  PersonalFoodRecord,
  PreparationType,
  ServingEquivalent,
  ServingEquivalentUnit,
} from '../../types/food';

interface FoodItemFormPanelProps {
  editingFood: PersonalFoodRecord | null;
  onSave: (input: PersonalFoodInput, editingId?: string) => Promise<void>;
  onCancel: () => void;
}

type NutrientFormStrings = Record<keyof NutrientValues, string>;

function toNutrientStrings(nutrients?: NutrientValues): NutrientFormStrings {
  return {
    calories: nutrients?.calories !== null && nutrients?.calories !== undefined ? String(nutrients.calories) : '',
    protein: nutrients?.protein !== null && nutrients?.protein !== undefined ? String(nutrients.protein) : '',
    carbs: nutrients?.carbs !== null && nutrients?.carbs !== undefined ? String(nutrients.carbs) : '',
    fat: nutrients?.fat !== null && nutrients?.fat !== undefined ? String(nutrients.fat) : '',
    fiber: nutrients?.fiber !== null && nutrients?.fiber !== undefined ? String(nutrients.fiber) : '',
    sugar: nutrients?.sugar !== null && nutrients?.sugar !== undefined ? String(nutrients.sugar) : '',
  };
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export function FoodItemFormPanel({
  editingFood,
  onSave,
  onCancel,
}: FoodItemFormPanelProps) {
  const [name, setName] = useState(editingFood?.name ?? '');
  const [category, setCategory] = useState<FoodCategory>(
    editingFood?.category ?? 'vegetarian',
  );
  const [preparationType, setPreparationType] = useState<PreparationType>(
    editingFood?.preparationType ?? 'homemade',
  );
  const [description, setDescription] = useState(editingFood?.description ?? '');
  const [referenceQuantity, setReferenceQuantity] = useState(
    editingFood ? String(editingFood.referenceQuantity) : '100',
  );
  const [referenceUnit, setReferenceUnit] = useState<FoodUnit>(
    editingFood?.referenceUnit ?? 'g',
  );
  const [nutrients, setNutrients] = useState<NutrientFormStrings>(() =>
    toNutrientStrings(editingFood?.nutrients),
  );
  const [servingEquivalents, setServingEquivalents] = useState<ServingEquivalent[]>(
    editingFood?.servingEquivalents ?? [],
  );
  const [sourceNote, setSourceNote] = useState(editingFood?.sourceNote ?? '');
  const [isEstimate, setIsEstimate] = useState(editingFood?.isEstimate ?? true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAddEquivalent = () => {
    const defaultBase: 'g' | 'ml' = referenceUnit === 'ml' ? 'ml' : 'g';
    setServingEquivalents((prev) => [
      ...prev,
      { unit: 'bowl', amount: 150, baseUnit: defaultBase },
    ]);
  };

  const handleUpdateEquivalent = (
    index: number,
    patch: Partial<ServingEquivalent>,
  ) => {
    setServingEquivalents((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
  };

  const handleRemoveEquivalent = (index: number) => {
    setServingEquivalents((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const refQty = Number(referenceQuantity);
    if (!name.trim()) {
      setError('Food name is required.');
      return;
    }
    if (!Number.isFinite(refQty) || refQty <= 0) {
      setError('Reference quantity must be greater than zero.');
      return;
    }

    const parsedNutrients: NutrientValues = {
      calories: parseOptionalNumber(nutrients.calories),
      protein: parseOptionalNumber(nutrients.protein),
      carbs: parseOptionalNumber(nutrients.carbs),
      fat: parseOptionalNumber(nutrients.fat),
      fiber: parseOptionalNumber(nutrients.fiber),
      sugar: parseOptionalNumber(nutrients.sugar),
    };

    const validEquivalents = servingEquivalents.filter(
      (eq) => Number.isFinite(eq.amount) && eq.amount > 0,
    );

    setSubmitting(true);
    try {
      await onSave(
        {
          name: name.trim(),
          category,
          preparationType,
          description: description.trim() || undefined,
          referenceQuantity: refQty,
          referenceUnit,
          nutrients: parsedNutrients,
          servingEquivalents: validEquivalents,
          sourceNote: sourceNote.trim() || undefined,
          isEstimate,
        },
        editingFood?.id,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save food.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-sm space-y-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            {editingFood ? 'Edit Food Item' : 'Add Food to My Foods'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Leave unknown nutritional values blank — they will not be treated as zero.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close food form"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Basic Info */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Food name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rice (Cooked), Homemade Chicken Curry"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as FoodCategory)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {FOOD_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Preparation type
          </label>
          <select
            value={preparationType}
            onChange={(e) => setPreparationType(e.target.value as PreparationType)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {PREPARATION_TYPES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Description (optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Medium oil, bone-in, steamed white rice"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Reference Quantity */}
      <div className="space-y-3 border-t border-slate-800 pt-4">
        <p className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
          Reference Quantity
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Quantity *
            </label>
            <input
              type="number"
              inputMode="decimal"
              min="0.1"
              step="any"
              required
              value={referenceQuantity}
              onChange={(e) => setReferenceQuantity(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">
              Unit *
            </label>
            <select
              value={referenceUnit}
              onChange={(e) => setReferenceUnit(e.target.value as FoodUnit)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              {FOOD_UNITS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Nutrients */}
      <div className="space-y-3 border-t border-slate-800 pt-4">
        <p className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
          Nutrition per {referenceQuantity || '—'} {referenceUnit}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {NUTRIENT_META.map((meta) => (
            <div key={meta.key}>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                {meta.label} ({meta.unit})
              </label>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.1"
                placeholder="Blank = unknown"
                value={nutrients[meta.key]}
                onChange={(e) =>
                  setNutrients((prev) => ({ ...prev, [meta.key]: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Serving Equivalents */}
      <div className="space-y-2.5 border-t border-slate-800 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
              Serving Equivalents (Optional)
            </p>
            <p className="text-[11px] text-slate-400">
              Define exact weights for bowls, pieces, or servings (e.g. 1 bowl = 150 g).
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddEquivalent}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-slate-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        {servingEquivalents.map((eq, index) => (
          <div
            key={`${eq.unit}-${index}`}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 text-xs"
          >
            <span className="text-slate-400">1</span>
            <select
              value={eq.unit}
              onChange={(e) =>
                handleUpdateEquivalent(index, {
                  unit: e.target.value as ServingEquivalentUnit,
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-100"
            >
              <option value="bowl">bowl</option>
              <option value="piece">piece</option>
              <option value="serving">serving</option>
            </select>
            <span className="text-slate-400">=</span>
            <input
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              value={eq.amount}
              onChange={(e) =>
                handleUpdateEquivalent(index, {
                  amount: Number(e.target.value) || 0,
                })
              }
              className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-100"
            />
            <select
              value={eq.baseUnit}
              onChange={(e) =>
                handleUpdateEquivalent(index, {
                  baseUnit: e.target.value as 'g' | 'ml',
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-100"
            >
              <option value="g">g</option>
              <option value="ml">ml</option>
            </select>
            <button
              type="button"
              onClick={() => handleRemoveEquivalent(index)}
              aria-label="Remove serving equivalent"
              className="ml-auto rounded-lg p-1.5 text-slate-400 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Source & Estimate */}
      <div className="grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Source / reference note (optional)
          </label>
          <input
            type="text"
            value={sourceNote}
            onChange={(e) => setSourceNote(e.target.value)}
            placeholder="e.g. Nutrition label, home estimate"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <div className="flex items-end pb-1.5">
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={isEstimate}
              onChange={(e) => setIsEstimate(e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-sky-500"
            />
            Label as user-entered estimate
          </label>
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

      <div className="flex justify-end gap-2">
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
            : editingFood
              ? 'Save Changes'
              : 'Save to My Foods'}
        </button>
      </div>
    </form>
  );
}

import { AlertCircle, ChefHat, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { generateId } from '../../lib/uuid';
import type { RecipeDraftIngredient, SaveRecipeInput } from '../../db/foodRepository';
import {
  calculateNutrientsForQuantity,
  calculateRecipeNutrition,
  FOOD_CATEGORIES,
  formatNutrientValue,
  getSupportedUnitsForFood,
  PREPARATION_TYPES,
} from '../../lib/food';
import type {
  FoodCategory,
  FoodUnit,
  PersonalFoodRecord,
  PreparationType,
} from '../../types/food';

interface RecipeBuilderPanelProps {
  foods: PersonalFoodRecord[];
  onSaveRecipe: (input: SaveRecipeInput) => Promise<void>;
  onCancel: () => void;
  onRequestAddFood: () => void;
}

interface DraftRow {
  id: string;
  foodId: string;
  quantity: string;
  unit: FoodUnit;
}

export function RecipeBuilderPanel({
  foods,
  onSaveRecipe,
  onCancel,
  onRequestAddFood,
}: RecipeBuilderPanelProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('non-vegetarian');
  const [preparationType, setPreparationType] =
    useState<PreparationType>('homemade');
  const [description, setDescription] = useState('');
  const [finalCookedWeight, setFinalCookedWeight] = useState('500');
  const [finalCookedUnit, setFinalCookedUnit] = useState<'g' | 'ml'>('g');
  const [isApproximate, setIsApproximate] = useState(true);
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAddRow = () => {
    const firstFood = foods[0];
    if (!firstFood) {
      return;
    }
    setRows((prev) => [
      ...prev,
      {
        id: generateId(),
        foodId: firstFood.id,
        quantity: String(firstFood.referenceQuantity),
        unit: firstFood.referenceUnit,
      },
    ]);
  };

  const resolvedIngredients: RecipeDraftIngredient[] = [];
  for (const row of rows) {
    const food = foods.find((f) => f.id === row.foodId);
    const qty = Number(row.quantity);
    if (food && Number.isFinite(qty) && qty > 0) {
      resolvedIngredients.push({ food, quantity: qty, unit: row.unit });
    }
  }

  const previewCalculations = resolvedIngredients.map((ing) => ({
    calculatedNutrients: calculateNutrientsForQuantity(
      ing.food,
      ing.quantity,
      ing.unit,
    ).nutrients,
  }));

  const cookedWeightNum = Number(finalCookedWeight) || 0;
  const preview = calculateRecipeNutrition(previewCalculations, cookedWeightNum);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Recipe name is required.');
      return;
    }
    if (resolvedIngredients.length === 0) {
      setError('Add at least one valid ingredient from My Foods.');
      return;
    }
    if (!Number.isFinite(cookedWeightNum) || cookedWeightNum <= 0) {
      setError('Final cooked yield weight must be greater than zero.');
      return;
    }

    setSubmitting(true);
    try {
      await onSaveRecipe({
        name: name.trim(),
        category,
        preparationType,
        description: description.trim() || undefined,
        finalCookedWeight: cookedWeightNum,
        finalCookedUnit,
        ingredients: resolvedIngredients,
        isApproximate,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save recipe.');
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
        <div className="flex items-start gap-2.5">
          <ChefHat className="mt-0.5 h-5 w-5 text-sky-400" />
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Homemade Recipe Builder
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Combine ingredients from My Foods and divide by final cooked yield.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close recipe builder"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {foods.length === 0 ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          <p className="font-semibold">No ingredients in My Foods yet.</p>
          <p className="mt-1">
            Add your raw ingredients (chicken, oil, onions, etc.) to My Foods first so the recipe builder can calculate nutrition accurately without guessing.
          </p>
          <button
            type="button"
            onClick={onRequestAddFood}
            className="mt-3 rounded-lg bg-amber-400 px-3 py-1.5 font-semibold text-slate-950"
          >
            Add First Ingredient
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Recipe name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mother's Homemade Chicken Curry"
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
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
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
                onChange={(e) =>
                  setPreparationType(e.target.value as PreparationType)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
              >
                {PREPARATION_TYPES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Ingredients */}
          <div className="space-y-2.5 border-t border-slate-800 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                  Ingredients
                </p>
                <p className="text-[11px] text-slate-400">
                  Missing an ingredient?{' '}
                  <button
                    type="button"
                    onClick={onRequestAddFood}
                    className="font-medium text-sky-400 hover:underline"
                  >
                    Add it to My Foods first
                  </button>
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddRow}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Ingredient
              </button>
            </div>

            {rows.map((row) => {
              const selectedFood = foods.find((f) => f.id === row.foodId);
              const units = selectedFood
                ? getSupportedUnitsForFood(selectedFood)
                : (['g'] as FoodUnit[]);

              return (
                <div
                  key={row.id}
                  className="grid gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-2.5 sm:grid-cols-[1fr_5.5rem_6rem_2.25rem]"
                >
                  <select
                    value={row.foodId}
                    onChange={(e) => {
                      const nextFood = foods.find((f) => f.id === e.target.value);
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id
                            ? {
                                ...r,
                                foodId: e.target.value,
                                unit: nextFood?.referenceUnit ?? 'g',
                              }
                            : r,
                        ),
                      );
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-100"
                  >
                    {foods.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.preparationType})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    inputMode="decimal"
                    min="0.1"
                    step="any"
                    value={row.quantity}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, quantity: e.target.value } : r,
                        ),
                      )
                    }
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-slate-100"
                  />

                  <select
                    value={row.unit}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id
                            ? { ...r, unit: e.target.value as FoodUnit }
                            : r,
                        ),
                      )
                    }
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs text-slate-100"
                  >
                    {units.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      setRows((prev) => prev.filter((r) => r.id !== row.id))
                    }
                    aria-label="Remove ingredient"
                    className="flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Final cooked yield */}
          <div className="grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Final cooked yield *
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="any"
                  required
                  value={finalCookedWeight}
                  onChange={(e) => setFinalCookedWeight(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                />
                <select
                  value={finalCookedUnit}
                  onChange={(e) =>
                    setFinalCookedUnit(e.target.value as 'g' | 'ml')
                  }
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                >
                  <option value="g">g</option>
                  <option value="ml">ml</option>
                </select>
              </div>
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={isApproximate}
                  onChange={(e) => setIsApproximate(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-sky-500"
                />
                Label recipe result as approximate
              </label>
            </div>
          </div>

          {/* Live nutrition preview */}
          {resolvedIngredients.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-200">
                  Per 100 {finalCookedUnit} (cooked)
                </span>
                {(isApproximate || preview.hasIncompleteNutrients) && (
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-300">
                    Approximate
                  </span>
                )}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-slate-300 sm:grid-cols-6">
                <span>
                  Cal: {formatNutrientValue(preview.per100Nutrients.calories, 'kcal')}
                </span>
                <span>
                  P: {formatNutrientValue(preview.per100Nutrients.protein, 'g')}
                </span>
                <span>
                  C: {formatNutrientValue(preview.per100Nutrients.carbs, 'g')}
                </span>
                <span>
                  F: {formatNutrientValue(preview.per100Nutrients.fat, 'g')}
                </span>
                <span>
                  Fib: {formatNutrientValue(preview.per100Nutrients.fiber, 'g')}
                </span>
                <span>
                  Sug: {formatNutrientValue(preview.per100Nutrients.sugar, 'g')}
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Notes (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Slow cooked, 1 tbsp oil"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500"
            />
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
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-medium text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Recipe to My Foods'}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

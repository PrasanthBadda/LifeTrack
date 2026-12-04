import { ChefHat, Copy, Pencil, Plus, Search, Trash2, Utensils } from 'lucide-react';
import { useState } from 'react';
import {
  createPersonalFood,
  createRecipeAndSaveToMyFoods,
  deletePersonalFood,
  duplicatePersonalFood,
  updatePersonalFood,
  type PersonalFoodInput,
  type SaveRecipeInput,
} from '../../db/foodRepository';
import { FOOD_CATEGORIES, formatNutrientValue } from '../../lib/food';
import type { FoodCategory, PersonalFoodRecord } from '../../types/food';
import { FoodItemFormPanel } from './FoodItemFormPanel';
import { RecipeBuilderPanel } from './RecipeBuilderPanel';

interface MyFoodsViewProps {
  foods: PersonalFoodRecord[];
}

export function MyFoodsView({ foods }: MyFoodsViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | 'all'>('all');
  const [mode, setMode] = useState<'list' | 'add_food' | 'edit_food' | 'recipe'>('list');
  const [editingFood, setEditingFood] = useState<PersonalFoodRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredFoods = foods.filter((food) => {
    if (categoryFilter !== 'all' && food.category !== categoryFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        food.name.toLowerCase().includes(q) ||
        food.preparationType.toLowerCase().includes(q) ||
        (food.description?.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  const handleSaveFood = async (input: PersonalFoodInput, editingId?: string) => {
    if (editingId) {
      await updatePersonalFood(editingId, input);
    } else {
      await createPersonalFood(input);
    }
    setEditingFood(null);
    setMode('list');
  };

  const handleSaveRecipe = async (input: SaveRecipeInput) => {
    await createRecipeAndSaveToMyFoods(input);
    setMode('list');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">My Foods</h2>
          <p className="text-xs text-slate-400">
            Your personal food database ({foods.length}{' '}
            {foods.length === 1 ? 'item' : 'items'}). Deleting a food keeps historical logs intact.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingFood(null);
              setMode('add_food');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            <Plus className="h-4 w-4" />
            Add Food
          </button>
          <button
            type="button"
            onClick={() => setMode('recipe')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <ChefHat className="h-4 w-4 text-sky-400" />
            Recipe Builder
          </button>
        </div>
      </div>

      {(mode === 'add_food' || mode === 'edit_food') && (
        <FoodItemFormPanel
          key={editingFood?.id ?? 'new'}
          editingFood={editingFood}
          onSave={handleSaveFood}
          onCancel={() => {
            setEditingFood(null);
            setMode('list');
          }}
        />
      )}

      {mode === 'recipe' && (
        <RecipeBuilderPanel
          foods={foods}
          onSaveRecipe={handleSaveRecipe}
          onCancel={() => setMode('list')}
          onRequestAddFood={() => {
            setEditingFood(null);
            setMode('add_food');
          }}
        />
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your saved foods..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by food category"
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as FoodCategory | 'all')
          }
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          <option value="all">All categories</option>
          {FOOD_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Empty or Filtered List */}
      {foods.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 px-5 py-10 text-center">
          <Utensils className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-3 text-sm font-semibold text-slate-200">
            Your personal food database is empty
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            Add foods manually as you eat them. Each preparation (e.g. homemade vs restaurant) can be saved separately and reused anytime.
          </p>
        </div>
      ) : filteredFoods.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 px-5 py-8 text-center text-xs text-slate-400">
          No saved foods match your search or category filter.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredFoods.map((food) => {
            const isConfirming = confirmDeleteId === food.id;
            return (
              <div
                key={food.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-100">
                        {food.name}
                      </h3>
                      <span className="rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] capitalize text-slate-300">
                        {food.preparationType}
                      </span>
                      <span className="rounded-full border border-slate-800 bg-slate-950 px-2 py-0.5 text-[11px] capitalize text-slate-400">
                        {food.category}
                      </span>
                      {food.isEstimate && (
                        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-300">
                          Estimate
                        </span>
                      )}
                    </div>

                    {food.description && (
                      <p className="text-xs text-slate-400">{food.description}</p>
                    )}

                    <p className="text-xs text-slate-300">
                      Per {food.referenceQuantity} {food.referenceUnit}:{' '}
                      <strong className="text-sky-300">
                        {formatNutrientValue(food.nutrients.calories, 'kcal')}
                      </strong>{' '}
                      · P {formatNutrientValue(food.nutrients.protein, 'g')} · C{' '}
                      {formatNutrientValue(food.nutrients.carbs, 'g')} · F{' '}
                      {formatNutrientValue(food.nutrients.fat, 'g')} · Fib{' '}
                      {formatNutrientValue(food.nutrients.fiber, 'g')} · Sug{' '}
                      {formatNutrientValue(food.nutrients.sugar, 'g')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-start">
                    {!isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void duplicatePersonalFood(food.id)}
                          title="Duplicate to create variation"
                          className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFood(food);
                            setMode('edit_food');
                          }}
                          title="Edit food"
                          className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(food.id)}
                          title="Delete food"
                          className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            void deletePersonalFood(food.id);
                          }}
                          className="rounded-lg bg-rose-500 px-2.5 py-1.5 text-xs font-semibold text-white"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

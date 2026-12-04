import { AlertCircle, Calendar, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  createFoodLog,
  deleteFoodLog,
  updateFoodLog,
} from '../../db/foodRepository';
import {
  calculateNutrientsForQuantity,
  formatNutrientValue,
  getSupportedUnitsForFood,
  MEAL_CATEGORIES,
} from '../../lib/food';
import {
  addDaysISO,
  formatDisplayDate,
  formatDisplayTime,
  formatLocalDateISO,
  formatLocalTimeHHMM,
} from '../../lib/sleep';
import type {
  DailyNutritionSummary,
  FoodLogRecord,
  FoodUnit,
  MealCategory,
  NutritionSettingsRecord,
  PersonalFoodRecord,
  WalkingRecommendation,
} from '../../types/food';
import { DailyNutritionDashboard } from './DailyNutritionDashboard';

interface DailyFoodLogViewProps {
  selectedDate: string;
  onChangeDate: (date: string) => void;
  foods: PersonalFoodRecord[];
  logs: FoodLogRecord[];
  summary: DailyNutritionSummary;
  settings: NutritionSettingsRecord;
  walkingRecommendation: WalkingRecommendation;
  onGoToMyFoods: () => void;
  onOpenSettings: () => void;
}

export function DailyFoodLogView({
  selectedDate,
  onChangeDate,
  foods,
  logs,
  summary,
  settings,
  walkingRecommendation,
  onGoToMyFoods,
  onOpenSettings,
}: DailyFoodLogViewProps) {
  const [todayISO] = useState(() => formatLocalDateISO(new Date()));
  const isToday = selectedDate === todayISO;

  const [foodSearch, setFoodSearch] = useState('');
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [quantity, setQuantity] = useState('100');
  const [unit, setUnit] = useState<FoodUnit>('g');
  const [mealCategory, setMealCategory] = useState<MealCategory>('breakfast');
  const [time, setTime] = useState(() => formatLocalTimeHHMM(new Date()));
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filteredFoods = foodSearch.trim()
    ? foods.filter((f) =>
        f.name.toLowerCase().includes(foodSearch.trim().toLowerCase()),
      )
    : foods;

  const activeFood =
    foods.find((f) => f.id === selectedFoodId) ?? filteredFoods[0] ?? null;

  const supportedUnits = activeFood
    ? getSupportedUnitsForFood(activeFood)
    : (['g'] as FoodUnit[]);
  const effectiveUnit = supportedUnits.includes(unit)
    ? unit
    : (supportedUnits[0] ?? 'g');

  const qtyNum = Number(quantity) || 0;
  const preview =
    activeFood && qtyNum > 0
      ? calculateNutrientsForQuantity(activeFood, qtyNum, effectiveUnit)
      : null;

  const dayLogs = logs.filter((log) => log.date === selectedDate);

  const handleSelectFood = (foodId: string) => {
    setSelectedFoodId(foodId);
    const next = foods.find((f) => f.id === foodId);
    if (next) {
      setUnit(next.referenceUnit);
      setQuantity(String(next.referenceQuantity));
    }
    setError(null);
  };

  const handleEditLog = (log: FoodLogRecord) => {
    setEditingLogId(log.id);
    setSelectedFoodId(log.foodId);
    setQuantity(String(log.quantity));
    setUnit(log.unit);
    setMealCategory(log.mealCategory);
    setTime(log.time);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingLogId(null);
    setTime(formatLocalTimeHHMM(new Date()));
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!activeFood) {
      setError('Select a food from My Foods first.');
      return;
    }
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setError('Quantity must be greater than zero.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        food: activeFood,
        quantity: qtyNum,
        unit: effectiveUnit,
        mealCategory,
        date: selectedDate,
        time,
      };
      if (editingLogId) {
        await updateFoodLog(editingLogId, payload);
        setEditingLogId(null);
      } else {
        await createFoodLog(payload);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save food log.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Date Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeDate(addDaysISO(selectedDate, -1))}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
          >
            Prev
          </button>
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-sky-400" />
            <input
              type="date"
              aria-label="Select food log date"
              value={selectedDate}
              onChange={(e) => onChangeDate(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 py-1.5 pr-2.5 pl-8 text-xs font-medium text-slate-100"
            />
          </div>
          <button
            type="button"
            onClick={() => onChangeDate(addDaysISO(selectedDate, 1))}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
          >
            Next
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-300">
            {isToday ? 'Today' : formatDisplayDate(selectedDate)}
          </span>
          {!isToday && (
            <button
              type="button"
              onClick={() => onChangeDate(todayISO)}
              className="rounded-lg bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-300"
            >
              Jump to Today
            </button>
          )}
        </div>
      </div>

      {/* Dashboard */}
      <DailyNutritionDashboard
        summary={summary}
        settings={settings}
        walkingRecommendation={walkingRecommendation}
        isToday={isToday}
        onOpenSettings={onOpenSettings}
      />

      {/* Quick Log Form */}
      <section
        aria-label="Log meal entry"
        className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-100">
            {editingLogId ? 'Edit Meal Entry' : 'Log Food'}
          </h2>
          {editingLogId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-xs font-medium text-slate-400 hover:text-slate-200"
            >
              Cancel edit
            </button>
          )}
        </div>

        {foods.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-5 text-center">
            <p className="text-xs text-slate-400">
              Your <strong>My Foods</strong> database is empty. Add a food item first to start logging meals.
            </p>
            <button
              type="button"
              onClick={onGoToMyFoods}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              <Plus className="h-4 w-4" />
              Go to My Foods
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={foodSearch}
                  onChange={(e) => setFoodSearch(e.target.value)}
                  placeholder="Filter My Foods..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <select
                aria-label="Select saved food"
                value={activeFood?.id ?? ''}
                onChange={(e) => handleSelectFood(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              >
                {filteredFoods.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.preparationType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Quantity
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.1"
                  step="any"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Unit
                </label>
                <select
                  value={effectiveUnit}
                  onChange={(e) => setUnit(e.target.value as FoodUnit)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                >
                  {supportedUnits.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Meal
                </label>
                <select
                  value={mealCategory}
                  onChange={(e) =>
                    setMealCategory(e.target.value as MealCategory)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                >
                  {MEAL_CATEGORIES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Time
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
                />
              </div>
            </div>

            {preview && !preview.error && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 text-xs text-slate-300">
                <span>
                  Calculated:{' '}
                  <strong className="text-sky-300">
                    {formatNutrientValue(preview.nutrients.calories, 'kcal')}
                  </strong>
                </span>
                <span>
                  P {formatNutrientValue(preview.nutrients.protein, 'g')} · C{' '}
                  {formatNutrientValue(preview.nutrients.carbs, 'g')} · F{' '}
                  {formatNutrientValue(preview.nutrients.fat, 'g')} · Fib{' '}
                  {formatNutrientValue(preview.nutrients.fiber, 'g')} · Sug{' '}
                  {formatNutrientValue(preview.nutrients.sugar, 'g')}
                </span>
              </div>
            )}

            {(error || preview?.error) && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error ?? preview?.error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || Boolean(preview?.error)}
              className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : editingLogId
                  ? 'Update Entry'
                  : 'Add to Daily Log'}
            </button>
          </form>
        )}
      </section>

      {/* Meal Sections */}
      <div className="space-y-4">
        {MEAL_CATEGORIES.map((meal) => {
          const mealLogs = dayLogs.filter((l) => l.mealCategory === meal.value);
          if (mealLogs.length === 0) {
            return null;
          }

          return (
            <section
              key={meal.value}
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
            >
              <h3 className="text-sm font-semibold text-slate-100">
                {meal.label}
              </h3>
              <ul className="mt-3 space-y-2">
                {mealLogs.map((log) => {
                  const isConfirming = confirmDeleteId === log.id;
                  const canEdit = foods.some((f) => f.id === log.foodId);

                  return (
                    <li
                      key={log.id}
                      className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-100">
                            {log.foodNameSnapshot}
                          </span>
                          <span className="text-xs text-sky-300">
                            {log.quantity} {log.unit}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {formatDisplayTime(log.time)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatNutrientValue(log.nutrients.calories, 'kcal')} · P{' '}
                          {formatNutrientValue(log.nutrients.protein, 'g')} · C{' '}
                          {formatNutrientValue(log.nutrients.carbs, 'g')} · F{' '}
                          {formatNutrientValue(log.nutrients.fat, 'g')}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 self-end sm:self-center">
                        {!isConfirming ? (
                          <>
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => handleEditLog(log)}
                                aria-label="Edit food log entry"
                                className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(log.id)}
                              aria-label="Delete food log entry"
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
                                void deleteFoodLog(log.id);
                              }}
                              className="rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        {dayLogs.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-4 py-8 text-center text-xs text-slate-400">
            No meals logged for {isToday ? 'today' : formatDisplayDate(selectedDate)} yet.
          </div>
        )}
      </div>
    </div>
  );
}

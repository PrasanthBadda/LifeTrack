import { CheckCircle2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { saveNutritionSettings } from '../../db/foodRepository';
import type { NutritionSettingsRecord } from '../../types/food';

interface NutritionSettingsViewProps {
  settings: NutritionSettingsRecord;
}

function parseTarget(val: string): number | null {
  const trimmed = val.trim();
  if (!trimmed) {
    return null;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function NutritionSettingsView({ settings }: NutritionSettingsViewProps) {
  const [calories, setCalories] = useState(
    settings.targets.calories ? String(settings.targets.calories) : '',
  );
  const [protein, setProtein] = useState(
    settings.targets.protein ? String(settings.targets.protein) : '',
  );
  const [carbs, setCarbs] = useState(
    settings.targets.carbs ? String(settings.targets.carbs) : '',
  );
  const [fat, setFat] = useState(
    settings.targets.fat ? String(settings.targets.fat) : '',
  );

  const [walkingEnabled, setWalkingEnabled] = useState(
    settings.walkingPrefs.enabled,
  );
  const [baselineSteps, setBaselineSteps] = useState(
    String(settings.walkingPrefs.baselineSteps),
  );
  const [stepsPer100Kcal, setStepsPer100Kcal] = useState(
    String(settings.walkingPrefs.stepsPer100Kcal),
  );
  const [minHistoricalDays, setMinHistoricalDays] = useState(
    String(settings.walkingPrefs.minHistoricalDays),
  );
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await saveNutritionSettings(
      {
        calories: parseTarget(calories),
        protein: parseTarget(protein),
        carbs: parseTarget(carbs),
        fat: parseTarget(fat),
      },
      {
        enabled: walkingEnabled,
        baselineSteps: Math.max(1000, Number(baselineSteps) || 6000),
        stepsPer100Kcal: Math.max(500, Number(stepsPer100Kcal) || 2000),
        minHistoricalDays: Math.max(1, Number(minHistoricalDays) || 3),
      },
    );
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Daily Nutrition Targets
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Configure your own daily goals. Leave any field blank if you do not want a target for that nutrient.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Daily Calories (kcal)
            </label>
            <input
              type="number"
              min="1"
              placeholder="Not set"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Protein (g)
            </label>
            <input
              type="number"
              min="1"
              placeholder="Not set"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Carbohydrates (g)
            </label>
            <input
              type="number"
              min="1"
              placeholder="Not set"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Total Fat (g)
            </label>
            <input
              type="number"
              min="1"
              placeholder="Not set"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-600"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Walking Recommendation Preferences
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Suggestion only (actual step tracking stays in your phone&apos;s fitness app).
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-200">
            <input
              type="checkbox"
              checked={walkingEnabled}
              onChange={(e) => setWalkingEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-sky-500"
            />
            Enabled
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Baseline daily steps
            </label>
            <input
              type="number"
              min="1000"
              step="500"
              value={baselineSteps}
              onChange={(e) => setBaselineSteps(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Adjustment (steps / 100 kcal)
            </label>
            <input
              type="number"
              min="500"
              step="100"
              value={stepsPer100Kcal}
              onChange={(e) => setStepsPer100Kcal(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Min. historical days
            </label>
            <input
              type="number"
              min="1"
              max="14"
              value={minHistoricalDays}
              onChange={(e) => setMinHistoricalDays(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100"
            />
          </div>
        </div>
      </section>

      {saved && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Nutrition settings saved.</span>
        </div>
      )}

      <button
        type="submit"
        className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 sm:w-auto sm:px-6"
      >
        Save Settings
      </button>
    </form>
  );
}

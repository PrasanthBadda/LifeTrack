import { AlertTriangle, Footprints, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { formatNutrientValue, NUTRIENT_META } from '../../lib/food';
import type {
  DailyNutritionSummary,
  NutritionSettingsRecord,
  NutritionTargets,
  WalkingRecommendation,
} from '../../types/food';

interface DailyNutritionDashboardProps {
  summary: DailyNutritionSummary;
  settings: NutritionSettingsRecord;
  walkingRecommendation: WalkingRecommendation;
  isToday: boolean;
  onOpenSettings: () => void;
}

export function DailyNutritionDashboard({
  summary,
  settings,
  walkingRecommendation,
  isToday,
  onOpenSettings,
}: DailyNutritionDashboardProps) {
  const [showTips, setShowTips] = useState(false);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              {isToday ? "Today's Nutrition" : `Nutrition for ${summary.date}`}
            </h2>
            <p className="text-xs text-slate-400">
              {summary.entriesCount}{' '}
              {summary.entriesCount === 1 ? 'food entry' : 'food entries'} logged
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowTips((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
          >
            <HelpCircle className="h-3.5 w-3.5 text-sky-400" />
            {showTips ? 'Hide nutrient guide' : 'What do these do?'}
          </button>
        </div>

        {summary.hasIncompleteEntries && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Some logged foods have blank nutritional fields. Totals reflect only known values (missing values are not treated as zero).
            </span>
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NUTRIENT_META.map((meta) => {
            const consumed = summary.totals[meta.key];
            const isIncomplete = summary.incompleteFields[meta.key];
            const targetKey = meta.key as keyof NutritionTargets;
            const target =
              meta.key === 'calories' ||
              meta.key === 'protein' ||
              meta.key === 'carbs' ||
              meta.key === 'fat'
                ? settings.targets[targetKey]
                : null;

            const pct =
              target !== null && target > 0 && consumed !== null
                ? Math.round((consumed / target) * 100)
                : null;
            const remaining =
              target !== null && consumed !== null
                ? Math.round((target - consumed) * 10) / 10
                : null;

            return (
              <div
                key={meta.key}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400">
                    {meta.label}
                  </span>
                  {isIncomplete && (
                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300">
                      Incomplete
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="text-lg font-semibold text-slate-100">
                    {formatNutrientValue(consumed, meta.unit)}
                  </span>
                  {target !== null && (
                    <span className="text-xs text-slate-400">
                      / {formatNutrientValue(target, meta.unit)}
                    </span>
                  )}
                </div>

                {target !== null && pct !== null && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pct > 100 ? 'bg-amber-400' : 'bg-sky-400'
                        }`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{pct}% achieved</span>
                      <span>
                        {remaining !== null && remaining >= 0
                          ? `${remaining} ${meta.unit} left`
                          : `${Math.abs(remaining ?? 0)} ${meta.unit} over`}
                      </span>
                    </div>
                  </div>
                )}

                {showTips && (
                  <p className="mt-2 border-t border-slate-800/80 pt-2 text-[11px] leading-relaxed text-slate-400">
                    {meta.beginnerTip}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Walking Recommendation (shown for today) */}
      {isToday && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <Footprints className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Daily Walking Suggestion
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {walkingRecommendation.reason}
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                  {walkingRecommendation.assumptions}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenSettings}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
            >
              Adjust
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

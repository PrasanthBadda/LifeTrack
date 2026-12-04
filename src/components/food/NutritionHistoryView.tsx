import { BarChart3 } from 'lucide-react';
import {
  formatNutrientValue,
  getDailyNutritionSeries,
  getPeriodNutritionAverage,
} from '../../lib/food';
import { formatDisplayDate } from '../../lib/sleep';
import type { FoodLogRecord } from '../../types/food';

interface NutritionHistoryViewProps {
  logs: FoodLogRecord[];
  onSelectDate: (date: string) => void;
}

export function NutritionHistoryView({
  logs,
  onSelectDate,
}: NutritionHistoryViewProps) {
  const sevenDayAvg = getPeriodNutritionAverage(logs, 7);
  const thirtyDayAvg = getPeriodNutritionAverage(logs, 30);
  const sevenDaySeries = getDailyNutritionSeries(logs, 7);

  const maxCalories = Math.max(
    1500,
    ...sevenDaySeries.map((d) => d.totals.calories ?? 0),
  );

  // Unique dates with logged meals, newest first
  const loggedDates = Array.from(new Set(logs.map((l) => l.date))).sort((a, b) =>
    b.localeCompare(a),
  );

  return (
    <div className="space-y-6">
      {/* 7-day and 30-day averages */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              7-Day Averages
            </h2>
            <span className="text-[11px] text-slate-400">
              {sevenDayAvg.daysWithData}{' '}
              {sevenDayAvg.daysWithData === 1 ? 'day' : 'days'} with data
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Calories</p>
              <p className="mt-1 font-semibold text-sky-300">
                {formatNutrientValue(sevenDayAvg.averages.calories, 'kcal')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Protein</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(sevenDayAvg.averages.protein, 'g')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Carbs</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(sevenDayAvg.averages.carbs, 'g')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Fat</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(sevenDayAvg.averages.fat, 'g')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Fiber</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(sevenDayAvg.averages.fiber, 'g')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Sugar</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(sevenDayAvg.averages.sugar, 'g')}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              30-Day Averages
            </h2>
            <span className="text-[11px] text-slate-400">
              {thirtyDayAvg.daysWithData}{' '}
              {thirtyDayAvg.daysWithData === 1 ? 'day' : 'days'} with data
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Calories</p>
              <p className="mt-1 font-semibold text-sky-300">
                {formatNutrientValue(thirtyDayAvg.averages.calories, 'kcal')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Protein</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(thirtyDayAvg.averages.protein, 'g')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Carbs</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(thirtyDayAvg.averages.carbs, 'g')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Fat</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(thirtyDayAvg.averages.fat, 'g')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Fiber</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(thirtyDayAvg.averages.fiber, 'g')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <p className="text-slate-400">Sugar</p>
              <p className="mt-1 font-semibold text-slate-100">
                {formatNutrientValue(thirtyDayAvg.averages.sugar, 'g')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Calorie Trend Chart */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-slate-100">
            7-Day Calorie Trend
          </h2>
        </div>
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 px-3 pt-5 pb-3">
          <div className="grid h-36 grid-cols-7 items-end gap-2 sm:gap-3">
            {sevenDaySeries.map((day) => {
              const cals = day.totals.calories ?? 0;
              const heightPct =
                cals > 0 ? Math.max(8, Math.round((cals / maxCalories) * 100)) : 0;
              return (
                <div
                  key={day.date}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                  title={`${day.date}: ${formatNutrientValue(day.totals.calories, 'kcal')}`}
                >
                  <span className="h-4 truncate text-[10px] font-medium text-slate-400">
                    {cals > 0 ? Math.round(cals) : ''}
                  </span>
                  <div className="flex w-full flex-1 items-end justify-center">
                    {cals > 0 ? (
                      <div
                        className="w-full max-w-8 rounded-t-lg bg-gradient-to-t from-sky-600 to-sky-400"
                        style={{ height: `${heightPct}%` }}
                      />
                    ) : (
                      <div className="h-1 w-full max-w-8 rounded-full bg-slate-800" />
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Historical Daily Records */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <h2 className="text-sm font-semibold text-slate-100">
          Historical Daily Summaries
        </h2>
        {loggedDates.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            No food logs recorded yet.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {loggedDates.slice(0, 30).map((date) => {
              const summary = getPeriodNutritionAverage(
                logs.filter((l) => l.date === date),
                3650,
              );
              const dayLogsCount = logs.filter((l) => l.date === date).length;
              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => onSelectDate(date)}
                  className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-3 text-left text-xs transition-colors hover:border-slate-700"
                >
                  <div>
                    <span className="font-semibold text-slate-100">
                      {formatDisplayDate(date)}
                    </span>
                    <span className="ml-2 text-slate-400">
                      ({dayLogsCount} {dayLogsCount === 1 ? 'item' : 'items'})
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-slate-300">
                    <span className="font-semibold text-sky-300">
                      {formatNutrientValue(summary.averages.calories, 'kcal')}
                    </span>
                    <span>P {formatNutrientValue(summary.averages.protein, 'g')}</span>
                    <span>C {formatNutrientValue(summary.averages.carbs, 'g')}</span>
                    <span>F {formatNutrientValue(summary.averages.fat, 'g')}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

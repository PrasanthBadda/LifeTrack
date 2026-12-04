import { BarChart3 } from 'lucide-react';
import { formatDuration } from '../../lib/sleep';
import type { WeeklySleepSummary } from '../../types/sleep';

interface WeeklySleepChartProps {
  summary: WeeklySleepSummary;
}

const TARGET_MINUTES = 8 * 60;

export function WeeklySleepChart({ summary }: WeeklySleepChartProps) {
  const maxMinutes = Math.max(
    TARGET_MINUTES,
    ...summary.days.map((day) => day.durationMinutes),
  );

  return (
    <section
      aria-label="Weekly sleep summary"
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-slate-100">Last 7 Days</h2>
        </div>
        <span className="text-xs text-slate-400">
          {summary.completedNights} completed{' '}
          {summary.completedNights === 1 ? 'night' : 'nights'}
        </span>
      </div>

      {/* Summary metrics */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <p className="text-[11px] font-medium text-slate-400">7-Day Average</p>
          <p className="mt-1 text-sm font-semibold text-slate-100 sm:text-base">
            {formatDuration(summary.averageMinutes)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <p className="text-[11px] font-medium text-slate-400">Total Sleep</p>
          <p className="mt-1 text-sm font-semibold text-slate-100 sm:text-base">
            {summary.totalMinutes > 0 ? formatDuration(summary.totalMinutes) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <p className="text-[11px] font-medium text-slate-400">Longest</p>
          <p className="mt-1 text-sm font-semibold text-sky-300 sm:text-base">
            {formatDuration(summary.longestMinutes)}
          </p>
        </div>
      </div>

      {/* 7-day bar chart */}
      <div className="relative mt-5 rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 pt-6 pb-3">
        <div className="grid h-36 grid-cols-7 items-end gap-2 sm:gap-3">
          {summary.days.map((day) => {
            const heightPct =
              day.durationMinutes > 0
                ? Math.max(8, Math.round((day.durationMinutes / maxMinutes) * 100))
                : 0;
            const hoursLabel =
              day.durationMinutes > 0
                ? `${(day.durationMinutes / 60).toFixed(1)}h`
                : '';

            return (
              <div
                key={day.date}
                className="flex h-full flex-col items-center justify-end gap-1.5"
                title={`${day.shortDate}: ${
                  day.hasEntry ? formatDuration(day.durationMinutes) : 'No completed entry'
                }`}
              >
                <span className="h-4 text-[10px] font-medium text-slate-400">
                  {hoursLabel}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  {day.durationMinutes > 0 ? (
                    <div
                      className="w-full max-w-8 rounded-t-lg bg-gradient-to-t from-sky-600 to-sky-400 transition-all duration-300"
                      style={{ height: `${heightPct}%` }}
                    />
                  ) : (
                    <div className="h-1 w-full max-w-8 rounded-full bg-slate-800" />
                  )}
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  {day.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

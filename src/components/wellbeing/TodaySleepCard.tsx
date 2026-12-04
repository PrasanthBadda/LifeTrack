import { ArrowRight, Clock, Moon, Sun } from 'lucide-react';
import {
  formatDisplayDate,
  formatDisplayTime,
  formatDuration,
} from '../../lib/sleep';
import type { SleepRecord } from '../../types/sleep';

interface TodaySleepCardProps {
  todayRecord: SleepRecord | null;
  latestIncomplete: SleepRecord | null;
  onCompleteRecord: (record: SleepRecord) => void;
}

export function TodaySleepCard({
  todayRecord,
  latestIncomplete,
  onCompleteRecord,
}: TodaySleepCardProps) {
  const showIncompletePrompt =
    latestIncomplete && latestIncomplete.id !== todayRecord?.id;

  return (
    <div className="space-y-3">
      <section
        aria-label="Today's sleep"
        className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Today&apos;s Sleep</h2>
            <p className="text-xs text-slate-400">
              {todayRecord
                ? `Logged for ${formatDisplayDate(todayRecord.wakeDate ?? todayRecord.sleepDate)}`
                : 'No sleep record for today yet.'}
            </p>
          </div>

          {todayRecord && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                todayRecord.status === 'complete'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              {todayRecord.status === 'complete' ? 'Complete' : 'Incomplete'}
            </span>
          )}
        </div>

        {todayRecord ? (
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Moon className="h-3.5 w-3.5 text-sky-400" />
                <span>Bedtime</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-100 sm:text-base">
                {formatDisplayTime(todayRecord.bedtime)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {formatDisplayDate(todayRecord.sleepDate)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Wake-up</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-100 sm:text-base">
                {formatDisplayTime(todayRecord.wakeTime)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {todayRecord.wakeDate
                  ? formatDisplayDate(todayRecord.wakeDate)
                  : 'Pending'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                <span>Duration</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-sky-300 sm:text-base">
                {todayRecord.status === 'complete'
                  ? formatDuration(todayRecord.durationMinutes)
                  : 'Pending'}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {todayRecord.status === 'complete' ? 'Total sleep' : 'Add wake-up'}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-4 py-5 text-center text-xs text-slate-400">
            Use the sleep form to record last night&apos;s sleep or tonight&apos;s bedtime.
          </div>
        )}

        {todayRecord?.status === 'incomplete' && (
          <button
            type="button"
            onClick={() => onCompleteRecord(todayRecord)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200"
          >
            <span>Add wake-up time to complete today&apos;s entry</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </section>

      {showIncompletePrompt && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <div>
            <span className="font-semibold">Incomplete bedtime logged:</span>{' '}
            <span>
              {formatDisplayDate(latestIncomplete.sleepDate)} at{' '}
              {formatDisplayTime(latestIncomplete.bedtime)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onCompleteRecord(latestIncomplete)}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 font-semibold text-slate-950 transition-colors hover:bg-amber-300"
          >
            Complete now
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

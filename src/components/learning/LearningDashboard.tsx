import { Bookmark, CheckCircle2, Clock, Flame, Sparkles } from 'lucide-react';
import { formatDisplayDate } from '../../lib/sleep';
import type { LearningDashboardStats, LearningSectionType } from '../../types/learning';

interface LearningDashboardProps {
  stats: LearningDashboardStats;
  onSelectSection: (section: LearningSectionType) => void;
}

export function LearningDashboard({
  stats,
  onSelectSection,
}: LearningDashboardProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onSelectSection('learned')}
          className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-left transition-colors hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Learned</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-100">
            {stats.totalLearned}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Completed topics</p>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('want_to_learn')}
          className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-left transition-colors hover:border-sky-500/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Want to Learn
            </span>
            <Bookmark className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-100">
            {stats.totalWantToLearn}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Queued topics</p>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('want_to_learn')}
          className="col-span-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-left transition-colors hover:border-amber-500/40 sm:col-span-1"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              High Priority
            </span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-amber-300">
            {stats.highPriorityCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Focus next</p>
        </button>
      </div>

      {(stats.recentlyCompleted.length > 0 || stats.recentlyAdded.length > 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>Recently Completed</span>
            </div>
            {stats.recentlyCompleted.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No completed topics yet.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-1.5">
                {stats.recentlyCompleted.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate font-medium text-slate-200">
                      {item.topicName}
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatDisplayDate(item.completionDate ?? item.learningDate)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              <span>Recently Added</span>
            </div>
            <ul className="mt-2.5 space-y-1.5">
              {stats.recentlyAdded.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate font-medium text-slate-200">
                    {item.topicName}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${
                      item.sectionType === 'learned'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                    }`}
                  >
                    {item.sectionType === 'learned' ? 'Learned' : 'Want to Learn'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

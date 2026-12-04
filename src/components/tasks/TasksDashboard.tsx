import { Award, Coins, ListTodo } from 'lucide-react';
import type { TaskDashboardStats, TaskTabFilter } from '../../types/tasks';

interface TasksDashboardProps {
  stats: TaskDashboardStats;
  onSelectTab: (tab: TaskTabFilter) => void;
}

export function TasksDashboard({ stats, onSelectTab }: TasksDashboardProps) {
  const { levelInfo } = stats;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {/* Level & XP Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-sky-400" />
              <span className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                Level {levelInfo.level}
              </span>
            </div>
            <span className="text-xs font-medium text-slate-400">
              {levelInfo.totalXp.toLocaleString()} Lifetime XP
            </span>
          </div>

          <div className="mt-3 space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>
                {levelInfo.xpIntoCurrentLevel} / {levelInfo.xpRequiredForNextLevel} XP
              </span>
              <span>
                {levelInfo.xpRequiredForNextLevel - levelInfo.xpIntoCurrentLevel} XP to Level{' '}
                {levelInfo.level + 1}
              </span>
            </div>
          </div>
        </div>

        {/* Task Points Balance Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="h-4.5 w-4.5 text-amber-400" />
              <span className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                Task-Point Balance
              </span>
            </div>
            <ListTodo className="h-4 w-4 text-slate-500" />
          </div>
          <p
            className={`mt-2 text-2xl font-semibold ${
              stats.pointsBalance < 0 ? 'text-rose-400' : 'text-emerald-300'
            }`}
          >
            {stats.pointsBalance} pts
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Earned on timely completion · Deducted on missed deadlines
          </p>
        </div>
      </div>

      {/* Task Counts */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <button
          type="button"
          onClick={() => onSelectTab('all')}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-left transition-colors hover:border-slate-700"
        >
          <p className="text-[11px] text-slate-400">Total</p>
          <p className="mt-1 text-lg font-semibold text-slate-100">
            {stats.totalTasks}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('pending')}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-left transition-colors hover:border-sky-500/40"
        >
          <p className="text-[11px] text-slate-400">Pending</p>
          <p className="mt-1 text-lg font-semibold text-sky-300">
            {stats.pendingCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('completed')}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-left transition-colors hover:border-emerald-500/40"
        >
          <p className="text-[11px] text-slate-400">Completed</p>
          <p className="mt-1 text-lg font-semibold text-emerald-300">
            {stats.completedCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('overdue')}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-left transition-colors hover:border-rose-500/40"
        >
          <p className="text-[11px] text-slate-400">Overdue</p>
          <p className="mt-1 text-lg font-semibold text-rose-400">
            {stats.overdueCount}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('completed_late')}
          className="col-span-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-left transition-colors hover:border-amber-500/40 sm:col-span-1"
        >
          <p className="text-[11px] text-slate-400">Completed Late</p>
          <p className="mt-1 text-lg font-semibold text-amber-300">
            {stats.completedLateCount}
          </p>
        </button>
      </div>
    </div>
  );
}

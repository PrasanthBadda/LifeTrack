import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Database,
  Home,
  LayoutGrid,
  ListTodo,
  Settings,
  Smartphone,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PwaInstallCard } from '../components/pwa/PwaInstallCard';
import { DataManagementView } from '../components/settings/DataManagementView';
import { MyTasksView } from '../components/tasks/MyTasksView';
import { SectionHeader } from '../components/ui/SectionHeader';
import { NAV_SECTIONS } from '../config/navigation';
import { verifyLocalDatabase, type LocalDbStatus } from '../db/healthCheck';
import {
  getUserProgress,
  listTasks,
  reconcileOverdueTasks,
} from '../db/taskRepository';
import { useOnlineStatus } from '../lib/pwa';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  calculateTaskDashboardStats,
  DEFAULT_USER_PROGRESS,
} from '../lib/tasks';
import type { SectionId } from '../types/navigation';
import type { TaskRecord } from '../types/tasks';

interface HomeSectionProps {
  onSelectSection: (section: SectionId) => void;
}

export function HomeSection({ onSelectSection }: HomeSectionProps) {
  const [homeTab, setHomeTab] = useState<'overview' | 'tasks' | 'settings'>('overview');
  const isOnline = useOnlineStatus();
  const [dbStatus, setDbStatus] = useState<LocalDbStatus>({
    ready: false,
    databaseName: 'lifeTrackerDB',
    lastCheckedAt: null,
  });

  useEffect(() => {
    let active = true;
    verifyLocalDatabase().then((status) => {
      if (active) {
        setDbStatus(status);
      }
    });
    void reconcileOverdueTasks();
    return () => {
      active = false;
    };
  }, []);

  const tasks = useLiveQuery(() => listTasks(), [], [] as TaskRecord[]);
  const progress = useLiveQuery(
    () => getUserProgress(),
    [],
    DEFAULT_USER_PROGRESS,
  );
  const taskStats = calculateTaskDashboardStats(tasks, progress);

  const moduleSections = NAV_SECTIONS.filter((section) => section.id !== 'home');

  return (
    <div className="animate-section-enter space-y-6">
      <SectionHeader
        title="Home"
        description="Your personal life-tracking dashboard and My Tasks."
        icon={Home}
        badge={`Level ${taskStats.levelInfo.level}`}
      />

      <div
        role="tablist"
        aria-label="Home sections"
        className="grid max-w-md grid-cols-3 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={homeTab === 'overview'}
          onClick={() => setHomeTab('overview')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            homeTab === 'overview'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>Overview</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={homeTab === 'tasks'}
          onClick={() => setHomeTab('tasks')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            homeTab === 'tasks'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <ListTodo className="h-3.5 w-3.5" />
          <span>My Tasks ({taskStats.pendingCount + taskStats.overdueCount})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={homeTab === 'settings'}
          onClick={() => setHomeTab('settings')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            homeTab === 'settings'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
          <span>Settings</span>
        </button>
      </div>

      {homeTab === 'tasks' ? (
        <MyTasksView />
      ) : homeTab === 'settings' ? (
        <DataManagementView />
      ) : (
        <>
          <PwaInstallCard />
          <section aria-label="My Tasks summary">
            <button
              type="button"
              onClick={() => setHomeTab('tasks')}
              className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-sky-500/30 bg-slate-900/90 p-4 text-left transition-all hover:border-sky-400/50"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
                  <ListTodo className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    My Tasks · Level {taskStats.levelInfo.level}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {taskStats.pendingCount} pending · {taskStats.overdueCount} overdue ·{' '}
                    <span
                      className={
                        taskStats.pointsBalance < 0
                          ? 'font-semibold text-rose-400'
                          : 'font-semibold text-emerald-300'
                      }
                    >
                      {taskStats.pointsBalance} pts
                    </span>{' '}
                    · {taskStats.levelInfo.totalXp} XP
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-300" />
            </button>
          </section>

          <section aria-label="System readiness">
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Foundation Status
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">Local Storage</span>
                  <Database className="h-4 w-4 text-sky-400" />
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                  <CheckCircle2
                    className={`h-4 w-4 ${dbStatus.ready ? 'text-emerald-400' : 'text-slate-500'}`}
                  />
                  {dbStatus.ready ? 'IndexedDB Ready' : 'Checking...'}
                </p>
                <p className="mt-1 truncate text-xs text-slate-400">
                  Dexie ({dbStatus.databaseName})
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">PWA &amp; Offline</span>
                  <Smartphone className="h-4 w-4 text-sky-400" />
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-100">
                  {isOnline ? 'Online & Cached' : 'Offline Mode Active'}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  App-shell service worker configured
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">Cloud Backend</span>
                  <Cloud className="h-4 w-4 text-sky-400" />
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-100">
                  {isSupabaseConfigured ? 'Supabase Configured' : 'Placeholder Config'}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {isSupabaseConfigured
                    ? 'Ready for future sync modules'
                    : 'Add URL & publishable key in .env'}
                </p>
              </div>
            </div>
          </section>

          <section aria-label="Tracking modules">
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Modules
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {moduleSections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => onSelectSection(section.id)}
                    className="group flex items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-left transition-all duration-150 hover:border-slate-700 hover:bg-slate-900 active:scale-[0.99]"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-800/80 text-slate-300 transition-colors group-hover:border-sky-500/30 group-hover:bg-sky-500/10 group-hover:text-sky-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">{section.label}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {section.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-200" />
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

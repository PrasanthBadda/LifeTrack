import { useLiveQuery } from 'dexie-react-hooks';
import { History, ListTodo, Plus, Search, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  completeTask,
  createTask,
  deleteTask,
  getUserProgress,
  listTasks,
  listTaskTransactions,
  reconcileOverdueTasks,
  updateTask,
} from '../../db/taskRepository';
import {
  calculateLevelFromXp,
  calculateTaskDashboardStats,
  DEFAULT_USER_PROGRESS,
  filterAndSortTasks,
  getAvailableTaskCategories,
  TASK_PRIORITY_OPTIONS,
} from '../../lib/tasks';
import type {
  TaskInput,
  TaskPriority,
  TaskRecord,
  TaskSortOption,
  TaskTabFilter,
  TaskTransactionRecord,
} from '../../types/tasks';
import { TaskCard } from './TaskCard';
import { TaskFormPanel } from './TaskFormPanel';
import { TasksDashboard } from './TasksDashboard';
import { TaskTransactionHistory } from './TaskTransactionHistory';

const STATUS_TABS: { id: TaskTabFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed_late', label: 'Late' },
];

export function MyTasksView() {
  const [activeTab, setActiveTab] = useState<TaskTabFilter>('all');
  const [showHistory, setShowHistory] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState<TaskPriority | 'all'>('all');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [sortBy, setSortBy] = useState<TaskSortOption>('deadline_asc');
  const [feedback, setFeedback] = useState<string | null>(null);

  const tasks = useLiveQuery(() => listTasks(), [], [] as TaskRecord[]);
  const transactions = useLiveQuery(
    () => listTaskTransactions(),
    [],
    [] as TaskTransactionRecord[],
  );
  const progress = useLiveQuery(
    () => getUserProgress(),
    [],
    DEFAULT_USER_PROGRESS,
  );

  // Reconcile overdue IST deadlines on mount, tab visibility change, and every 30s
  useEffect(() => {
    void reconcileOverdueTasks();

    const intervalId = window.setInterval(() => {
      void reconcileOverdueTasks();
    }, 30000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void reconcileOverdueTasks();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const stats = calculateTaskDashboardStats(tasks, progress);
  const availableCategories = getAvailableTaskCategories(tasks);
  const visibleTasks = filterAndSortTasks(tasks, {
    tab: activeTab,
    search,
    category,
    priority,
    deadlineDate,
    sortBy,
  });

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const handleSaveTask = async (input: TaskInput, editingId?: string) => {
    if (editingId) {
      await updateTask(editingId, input);
      showToast(`Updated "${input.title}".`);
    } else {
      await createTask(input);
      showToast(`Created "${input.title}".`);
    }
    setEditingTask(null);
    setShowForm(false);
  };

  const handleCompleteTask = async (id: string) => {
    const levelBefore = calculateLevelFromXp(progress.totalXp).level;
    const result = await completeTask(id);
    const levelAfter = calculateLevelFromXp(
      progress.totalXp + result.xpGained,
    ).level;

    if (result.task.status === 'completed') {
      const levelUpMsg =
        levelAfter > levelBefore ? ` Level Up! You reached Level ${levelAfter}!` : '';
      showToast(
        `Completed "${result.task.title}" (+${result.pointsDelta} pts, +${result.xpGained} XP).${levelUpMsg}`,
      );
    } else {
      showToast(
        `Marked "${result.task.title}" as Completed Late (0 pts, 0 XP).`,
      );
    }
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
    if (editingTask?.id === id) {
      setEditingTask(null);
      setShowForm(false);
    }
  };

  return (
    <div className="space-y-5">
      <TasksDashboard
        stats={stats}
        onSelectTab={(tab) => {
          setShowHistory(false);
          setActiveTab(tab);
        }}
      />

      {/* Action & View Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setShowHistory(false);
                setActiveTab(tab.id);
              }}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                !showHistory && activeTab === tab.id
                  ? 'bg-sky-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowHistory((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
              showHistory
                ? 'bg-sky-500 text-slate-950'
                : 'border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            History ({transactions.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setShowForm(true);
            setShowHistory(false);
          }}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300"
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {showForm && (
        <TaskFormPanel
          key={editingTask?.id ?? 'new'}
          editingTask={editingTask}
          availableCategories={availableCategories}
          onSave={handleSaveTask}
          onCancel={() => {
            setEditingTask(null);
            setShowForm(false);
          }}
        />
      )}

      {showHistory ? (
        <TaskTransactionHistory transactions={transactions} />
      ) : (
        <>
          {/* Search, Filters & Sort */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-slate-100"
            >
              <option value="all">All categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as TaskPriority | 'all')
              }
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-slate-100"
            >
              <option value="all">All priorities</option>
              {TASK_PRIORITY_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label} priority
                </option>
              ))}
            </select>

            <input
              type="date"
              aria-label="Filter by deadline date"
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-slate-100"
            />

            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-slate-100"
            >
              <option value="deadline_asc">Deadline (earliest)</option>
              <option value="deadline_desc">Deadline (latest)</option>
              <option value="priority">Highest priority</option>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="alphabetical">Alphabetical</option>
            </select>
          </div>

          {/* Task List */}
          {tasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 px-5 py-10 text-center">
              <ListTodo className="mx-auto h-8 w-8 text-slate-500" />
              <p className="mt-3 text-sm font-semibold text-slate-200">
                No tasks created yet
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
                Create tasks with IST deadlines, reward points, and missed-deadline penalties to earn XP and level up.
              </p>
            </div>
          ) : visibleTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 px-5 py-8 text-center text-xs text-slate-400">
              No tasks match your current tab or filters.
            </div>
          ) : (
            <div className="space-y-3">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onComplete={handleCompleteTask}
                  onEdit={(t) => {
                    setEditingTask(t);
                    setShowForm(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

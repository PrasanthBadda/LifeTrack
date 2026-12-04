import { useLiveQuery } from 'dexie-react-hooks';
import { Bookmark, BookOpen, CheckCircle2, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { LearningDashboard } from '../components/learning/LearningDashboard';
import { LearningEntryCard } from '../components/learning/LearningEntryCard';
import { LearningEntryFormPanel } from '../components/learning/LearningEntryFormPanel';
import { SectionHeader } from '../components/ui/SectionHeader';
import {
  createLearningEntry,
  deleteLearningEntry,
  listLearningEntries,
  moveLearningToLearned,
  moveLearningToWantToLearn,
  updateLearningEntry,
} from '../db/learningRepository';
import {
  calculateLearningDashboardStats,
  filterAndSortLearnings,
  getAvailableCategories,
  PRIORITY_OPTIONS,
} from '../lib/learning';
import type {
  LearningEntryInput,
  LearningPriority,
  LearningRecord,
  LearningSectionType,
  LearningSortOption,
} from '../types/learning';

interface SectionFilterState {
  search: string;
  category: string;
  priority: LearningPriority | 'all';
  dateFilter: string;
  sortBy: LearningSortOption;
}

export function LearningsSection() {
  const [activeTab, setActiveTab] = useState<LearningSectionType>('learned');
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<LearningRecord | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const [learnedFilters, setLearnedFilters] = useState<SectionFilterState>({
    search: '',
    category: 'all',
    priority: 'all',
    dateFilter: '',
    sortBy: 'recently_completed',
  });

  const [wantFilters, setWantFilters] = useState<SectionFilterState>({
    search: '',
    category: 'all',
    priority: 'all',
    dateFilter: '',
    sortBy: 'priority',
  });

  const records = useLiveQuery(
    () => listLearningEntries(),
    [],
    [] as LearningRecord[],
  );

  const stats = calculateLearningDashboardStats(records);
  const availableCategories = getAvailableCategories(records);

  const currentFilters =
    activeTab === 'learned' ? learnedFilters : wantFilters;
  const setCurrentFilters =
    activeTab === 'learned' ? setLearnedFilters : setWantFilters;

  const sectionTotalCount = records.filter(
    (r) => r.sectionType === activeTab,
  ).length;

  const visibleRecords = filterAndSortLearnings(records, {
    sectionType: activeTab,
    search: currentFilters.search,
    category: currentFilters.category,
    priority: currentFilters.priority,
    dateFilter: currentFilters.dateFilter,
    sortBy: currentFilters.sortBy,
  });

  const showBanner = (msg: string) => {
    setBannerMessage(msg);
    window.setTimeout(() => {
      setBannerMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleSave = async (input: LearningEntryInput, editingId?: string) => {
    if (editingId) {
      await updateLearningEntry(editingId, input);
      showBanner(`Updated "${input.topicName}".`);
    } else {
      await createLearningEntry(input);
      showBanner(
        `Added "${input.topicName}" to ${
          input.sectionType === 'learned' ? 'Learned' : 'Want to Learn'
        }.`,
      );
    }
    setEditingRecord(null);
    setShowForm(false);
  };

  const handleMarkDone = async (id: string) => {
    const moved = await moveLearningToLearned(id);
    showBanner(`Moved "${moved.topicName}" to Learned.`);
  };

  const handleMoveBack = async (id: string) => {
    const moved = await moveLearningToWantToLearn(id);
    showBanner(`Moved "${moved.topicName}" back to Want to Learn.`);
  };

  const handleDelete = async (id: string) => {
    await deleteLearningEntry(id);
    if (editingRecord?.id === id) {
      setEditingRecord(null);
      setShowForm(false);
    }
  };

  const hasActiveFilters =
    Boolean(currentFilters.search.trim()) ||
    currentFilters.category !== 'all' ||
    (activeTab === 'want_to_learn' && currentFilters.priority !== 'all') ||
    Boolean(currentFilters.dateFilter);

  return (
    <div className="animate-section-enter space-y-6">
      <SectionHeader
        title="My Learnings"
        description="Organize what you have learned and plan what to learn next."
        icon={BookOpen}
        badge="Knowledge Base"
      />

      <LearningDashboard
        stats={stats}
        onSelectSection={(section) => {
          setActiveTab(section);
          setShowForm(false);
          setEditingRecord(null);
        }}
      />

      {/* Two independent section tabs + Add button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Learning sections"
          className="grid flex-1 grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5 sm:max-w-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'learned'}
            onClick={() => {
              setActiveTab('learned');
              setShowForm(false);
              setEditingRecord(null);
            }}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'learned'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Learned ({stats.totalLearned})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'want_to_learn'}
            onClick={() => {
              setActiveTab('want_to_learn');
              setShowForm(false);
              setEditingRecord(null);
            }}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'want_to_learn'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>Want to Learn ({stats.totalWantToLearn})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRecord(null);
            setShowForm(true);
          }}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400"
        >
          <Plus className="h-4 w-4" />
          {activeTab === 'learned' ? 'Add Learned Topic' : 'Add Future Topic'}
        </button>
      </div>

      {bannerMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300"
        >
          {bannerMessage}
        </div>
      )}

      {showForm && (
        <LearningEntryFormPanel
          key={`${editingRecord?.id ?? 'new'}-${activeTab}`}
          sectionType={activeTab}
          editingRecord={editingRecord}
          availableCategories={availableCategories}
          onSave={handleSave}
          onCancel={() => {
            setEditingRecord(null);
            setShowForm(false);
          }}
        />
      )}

      {/* Search, Filter & Sort Bar */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={currentFilters.search}
            onChange={(e) =>
              setCurrentFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            placeholder="Search topic, notes, tags..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={currentFilters.category}
          onChange={(e) =>
            setCurrentFilters((prev) => ({ ...prev, category: e.target.value }))
          }
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          <option value="all">All categories</option>
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {activeTab === 'want_to_learn' ? (
          <select
            aria-label="Filter by priority"
            value={currentFilters.priority}
            onChange={(e) =>
              setCurrentFilters((prev) => ({
                ...prev,
                priority: e.target.value as LearningPriority | 'all',
              }))
            }
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            <option value="all">All priorities</option>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label} priority
              </option>
            ))}
          </select>
        ) : (
          <input
            type="date"
            aria-label="Filter by completion or learning date"
            value={currentFilters.dateFilter}
            onChange={(e) =>
              setCurrentFilters((prev) => ({
                ...prev,
                dateFilter: e.target.value,
              }))
            }
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        )}

        <select
          aria-label="Sort learning entries"
          value={currentFilters.sortBy}
          onChange={(e) =>
            setCurrentFilters((prev) => ({
              ...prev,
              sortBy: e.target.value as LearningSortOption,
            }))
          }
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          {activeTab === 'learned' && (
            <option value="recently_completed">Recently completed</option>
          )}
          {activeTab === 'want_to_learn' && (
            <option value="priority">Highest priority</option>
          )}
          <option value="newest">Recently added</option>
          <option value="oldest">Oldest added</option>
          <option value="alphabetical">Alphabetical (A–Z)</option>
        </select>
      </div>

      {/* Entries List / Empty States */}
      {sectionTotalCount === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 px-5 py-10 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-3 text-sm font-semibold text-slate-200">
            {activeTab === 'learned'
              ? 'No learned topics recorded yet'
              : 'Your Want to Learn list is empty'}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            {activeTab === 'learned'
              ? 'Add topics you have already mastered, or mark items in Want to Learn as Done to move them here automatically.'
              : 'Add skills or concepts you plan to learn next, set their priority, and attach helpful resources.'}
          </p>
        </div>
      ) : visibleRecords.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 px-5 py-8 text-center text-xs text-slate-400">
          <p>
            No {activeTab === 'learned' ? 'learned' : 'future'} topics match your current{' '}
            {currentFilters.search.trim() ? 'search' : 'filters'}.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                setCurrentFilters({
                  search: '',
                  category: 'all',
                  priority: 'all',
                  dateFilter: '',
                  sortBy:
                    activeTab === 'learned' ? 'recently_completed' : 'priority',
                })
              }
              className="mt-3 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Clear search &amp; filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleRecords.map((record) => (
            <LearningEntryCard
              key={record.id}
              record={record}
              onEdit={(rec) => {
                setEditingRecord(rec);
                setShowForm(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDelete={handleDelete}
              onMarkDone={handleMarkDone}
              onMoveBack={handleMoveBack}
            />
          ))}
        </div>
      )}
    </div>
  );
}

import { useLiveQuery } from 'dexie-react-hooks';
import { BarChart3, BookMarked, Settings, Utensils } from 'lucide-react';
import { useState } from 'react';
import { DailyFoodLogView } from '../components/food/DailyFoodLogView';
import { MyFoodsView } from '../components/food/MyFoodsView';
import { NutritionHistoryView } from '../components/food/NutritionHistoryView';
import { NutritionSettingsView } from '../components/food/NutritionSettingsView';
import { ProteinGoalModal } from '../components/food/ProteinGoalModal';
import { SectionHeader } from '../components/ui/SectionHeader';
import {
  acknowledgeProteinGoal,
  getNutritionSettings,
  isProteinGoalAcknowledged,
  listFoodLogs,
  listPersonalFoods,
} from '../db/foodRepository';
import {
  calculateDailyNutritionTotals,
  DEFAULT_NUTRITION_SETTINGS,
  getWalkingRecommendation,
  shouldShowProteinGoalPopup,
} from '../lib/food';
import { formatLocalDateISO } from '../lib/sleep';
import type { FoodLogRecord, PersonalFoodRecord } from '../types/food';

type FoodTab = 'daily' | 'my_foods' | 'history' | 'settings';

export function FoodSection() {
  const [activeTab, setActiveTab] = useState<FoodTab>('daily');
  const [todayISO] = useState(() => formatLocalDateISO(new Date()));
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const foods = useLiveQuery(
    () => listPersonalFoods(),
    [],
    [] as PersonalFoodRecord[],
  );
  const logs = useLiveQuery(() => listFoodLogs(), [], [] as FoodLogRecord[]);
  const settings = useLiveQuery(
    () => getNutritionSettings(),
    [],
    DEFAULT_NUTRITION_SETTINGS,
  );
  const proteinAcknowledgedToday = useLiveQuery(
    () => isProteinGoalAcknowledged(todayISO),
    [todayISO],
    true,
  );

  const dailySummary = calculateDailyNutritionTotals(logs, selectedDate);
  const todaySummary =
    selectedDate === todayISO
      ? dailySummary
      : calculateDailyNutritionTotals(logs, todayISO);
  const walkingRecommendation = getWalkingRecommendation(logs, settings);

  const showProteinPopup = shouldShowProteinGoalPopup({
    isToday: true,
    currentProtein: todaySummary.totals.protein,
    targetProtein: settings.targets.protein,
    acknowledgedToday: proteinAcknowledgedToday,
  });

  return (
    <div className="animate-section-enter space-y-5">
      <SectionHeader
        title="Food"
        description="Track meals, build your personal food database, and review nutrition trends."
        icon={Utensils}
        badge="Nutrition"
      />

      <div
        role="tablist"
        aria-label="Food subsections"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5 sm:grid-cols-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'daily'}
          onClick={() => setActiveTab('daily')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'daily'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <Utensils className="h-3.5 w-3.5" />
          <span>Daily Log</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'my_foods'}
          onClick={() => setActiveTab('my_foods')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'my_foods'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <BookMarked className="h-3.5 w-3.5" />
          <span>My Foods ({foods.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'history'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          <span>History</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'settings'}
          onClick={() => setActiveTab('settings')}
          className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'settings'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
          <span>Settings</span>
        </button>
      </div>

      {activeTab === 'daily' && (
        <DailyFoodLogView
          selectedDate={selectedDate}
          onChangeDate={setSelectedDate}
          foods={foods}
          logs={logs}
          summary={dailySummary}
          settings={settings}
          walkingRecommendation={walkingRecommendation}
          onGoToMyFoods={() => setActiveTab('my_foods')}
          onOpenSettings={() => setActiveTab('settings')}
        />
      )}

      {activeTab === 'my_foods' && <MyFoodsView foods={foods} />}

      {activeTab === 'history' && (
        <NutritionHistoryView
          logs={logs}
          onSelectDate={(date) => {
            setSelectedDate(date);
            setActiveTab('daily');
          }}
        />
      )}

      {activeTab === 'settings' && (
        <NutritionSettingsView
          key={settings.updatedAt}
          settings={settings}
        />
      )}

      {showProteinPopup &&
        todaySummary.totals.protein !== null &&
        settings.targets.protein !== null && (
          <ProteinGoalModal
            currentProtein={todaySummary.totals.protein}
            targetProtein={settings.targets.protein}
            onClose={() => void acknowledgeProteinGoal(todayISO)}
          />
        )}
    </div>
  );
}

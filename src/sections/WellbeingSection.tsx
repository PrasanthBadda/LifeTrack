import { useLiveQuery } from 'dexie-react-hooks';
import { HeartPulse } from 'lucide-react';
import { useState } from 'react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SleepEntryForm } from '../components/wellbeing/SleepEntryForm';
import { SleepHistoryList } from '../components/wellbeing/SleepHistoryList';
import { TodaySleepCard } from '../components/wellbeing/TodaySleepCard';
import { WeeklySleepChart } from '../components/wellbeing/WeeklySleepChart';
import {
  createSleepRecord,
  deleteSleepRecord,
  listSleepRecords,
  updateSleepRecord,
} from '../db/sleepRepository';
import { getTodaySleepRecord, getWeeklySleepSummary } from '../lib/sleep';
import type { SleepEntryInput, SleepRecord } from '../types/sleep';

export function WellbeingSection() {
  const [editingRecord, setEditingRecord] = useState<SleepRecord | null>(null);

  const records = useLiveQuery(() => listSleepRecords(), [], [] as SleepRecord[]);
  const todayRecord = getTodaySleepRecord(records);
  const latestIncomplete =
    records.find((record) => record.status === 'incomplete') ?? null;
  const weeklySummary = getWeeklySleepSummary(records);

  const handleSave = async (input: SleepEntryInput, editingId?: string) => {
    if (editingId) {
      await updateSleepRecord(editingId, input);
    } else {
      await createSleepRecord(input);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteSleepRecord(id);
    if (editingRecord?.id === id) {
      setEditingRecord(null);
    }
  };

  const handleSelectForEdit = (record: SleepRecord) => {
    setEditingRecord(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="animate-section-enter space-y-6">
      <SectionHeader
        title="Well-being"
        description="Track your bedtime, wake-up time, and daily sleep duration."
        icon={HeartPulse}
        badge="Sleep Tracking"
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <SleepEntryForm
            key={editingRecord?.id ?? 'new'}
            editingRecord={editingRecord}
            onSave={handleSave}
            onCancelEdit={() => setEditingRecord(null)}
          />
        </div>

        <div className="space-y-6 lg:col-span-7">
          <TodaySleepCard
            todayRecord={todayRecord}
            latestIncomplete={latestIncomplete}
            onCompleteRecord={handleSelectForEdit}
          />
          <WeeklySleepChart summary={weeklySummary} />
        </div>
      </div>

      <SleepHistoryList
        records={records}
        onEdit={handleSelectForEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}

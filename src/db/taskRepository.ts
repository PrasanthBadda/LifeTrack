import {
  DEFAULT_USER_PROGRESS,
  isTaskDeadlinePassed,
} from '../lib/tasks';
import { generateId } from '../lib/uuid';
import type {
  TaskInput,
  TaskRecord,
  TaskTransactionRecord,
  UserProgressRecord,
} from '../types/tasks';
import { db } from './dexie';

function validateTaskInput(input: TaskInput): void {
  if (!input.title.trim()) {
    throw new Error('Task title is required.');
  }
  if (!input.category.trim()) {
    throw new Error('Task category is required.');
  }
  if (!input.deadlineDate.trim()) {
    throw new Error('Deadline date is required.');
  }
  if (!Number.isFinite(input.rewardPoints) || input.rewardPoints < 0) {
    throw new Error('Reward points must be zero or positive.');
  }
  if (!Number.isFinite(input.penaltyPoints) || input.penaltyPoints < 0) {
    throw new Error('Penalty points must be zero or positive.');
  }
}

export async function listTasks(): Promise<TaskRecord[]> {
  const all = await db.tasks.toArray();
  return all.filter((task) => !task.deletedAt);
}

export async function listTaskTransactions(): Promise<TaskTransactionRecord[]> {
  const all = await db.taskTransactions.toArray();
  return all.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export async function getUserProgress(): Promise<UserProgressRecord> {
  const stored = await db.userProgress.get('default');
  return stored ?? DEFAULT_USER_PROGRESS;
}

/**
 * Checks all pending tasks against the current IST time inside a single Dexie
 * transaction. Applies missed-deadline penalties at most once per task.
 */
export async function reconcileOverdueTasks(
  now: Date = new Date(),
): Promise<number> {
  return db.transaction(
    'rw',
    [db.tasks, db.taskTransactions, db.userProgress],
    async () => {
      const allTasks = await db.tasks.toArray();
      const overdueCandidates = allTasks.filter(
        (task) =>
          !task.deletedAt &&
          task.status === 'pending' &&
          isTaskDeadlinePassed(task.deadlineDate, task.deadlineTime, now),
      );

      if (overdueCandidates.length === 0) {
        return 0;
      }

      const existingTx = await db.taskTransactions.toArray();
      const penalizedTaskIds = new Set(
        existingTx
          .filter((tx) => tx.type === 'penalty')
          .map((tx) => tx.taskId),
      );

      const currentProgress =
        (await db.userProgress.get('default')) ?? { ...DEFAULT_USER_PROGRESS };
      let nextBalance = currentProgress.pointsBalance;
      const nowIso = now.toISOString();
      let updatedCount = 0;

      for (const task of overdueCandidates) {
        const alreadyPenalized =
          task.penaltyApplied || penalizedTaskIds.has(task.id);

        const updatedTask: TaskRecord = {
          ...task,
          status: 'overdue',
          penaltyApplied: true,
          updatedAt: nowIso,
          syncStatus: 'local',
        };
        await db.tasks.put(updatedTask);
        updatedCount += 1;

        if (!alreadyPenalized) {
          nextBalance -= task.penaltyPoints;
          const tx: TaskTransactionRecord = {
            id: generateId(),
            taskId: task.id,
            taskTitleSnapshot: task.title,
            type: 'penalty',
            pointsDelta: -task.penaltyPoints,
            xpDelta: 0,
            reason: 'Missed task deadline (IST)',
            timestamp: nowIso,
            syncStatus: 'local',
          };
          await db.taskTransactions.put(tx);
          penalizedTaskIds.add(task.id);
        }
      }

      await db.userProgress.put({
        ...currentProgress,
        id: 'default',
        pointsBalance: nextBalance,
        updatedAt: nowIso,
        syncStatus: 'local',
      });

      return updatedCount;
    },
  );
}

export async function createTask(
  input: TaskInput,
  now: Date = new Date(),
): Promise<TaskRecord> {
  validateTaskInput(input);

  const nowIso = now.toISOString();
  const record: TaskRecord = {
    id: generateId(),
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category.trim(),
    priority: input.priority,
    deadlineDate: input.deadlineDate.trim(),
    deadlineTime: input.deadlineTime?.trim() || null,
    rewardPoints: Math.round(input.rewardPoints),
    penaltyPoints: Math.round(input.penaltyPoints),
    status: 'pending',
    completedAt: null,
    rewardApplied: false,
    penaltyApplied: false,
    xpAwarded: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
    syncStatus: 'local',
    deletedAt: null,
  };

  await db.tasks.put(record);
  await reconcileOverdueTasks(now);
  return (await db.tasks.get(record.id)) ?? record;
}

export async function updateTask(
  id: string,
  input: TaskInput,
): Promise<TaskRecord> {
  validateTaskInput(input);

  const existing = await db.tasks.get(id);
  if (!existing || existing.deletedAt) {
    throw new Error('Task not found.');
  }

  // Editing a task never re-awards or re-deducts historical points/XP.
  const updated: TaskRecord = {
    ...existing,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category.trim(),
    priority: input.priority,
    deadlineDate: input.deadlineDate.trim(),
    deadlineTime: input.deadlineTime?.trim() || null,
    rewardPoints: Math.round(input.rewardPoints),
    penaltyPoints: Math.round(input.penaltyPoints),
    updatedAt: new Date().toISOString(),
    syncStatus: 'local',
  };

  await db.tasks.put(updated);
  return updated;
}

export async function completeTask(
  id: string,
  now: Date = new Date(),
): Promise<{ task: TaskRecord; xpGained: number; pointsDelta: number }> {
  return db.transaction(
    'rw',
    [db.tasks, db.taskTransactions, db.userProgress],
    async () => {
      const task = await db.tasks.get(id);
      if (!task || task.deletedAt) {
        throw new Error('Task not found.');
      }
      if (task.status === 'completed' || task.status === 'completed_late') {
        throw new Error('Task is already completed.');
      }

      const nowIso = now.toISOString();
      const deadlinePassed = isTaskDeadlinePassed(
        task.deadlineDate,
        task.deadlineTime,
        now,
      );

      const currentProgress =
        (await db.userProgress.get('default')) ?? { ...DEFAULT_USER_PROGRESS };
      const existingTx = await db.taskTransactions
        .where('taskId')
        .equals(task.id)
        .toArray();

      if (!deadlinePassed) {
        const alreadyRewarded =
          task.rewardApplied || existingTx.some((tx) => tx.type === 'reward');
        const pointsDelta = alreadyRewarded ? 0 : task.rewardPoints;
        const xpGained = alreadyRewarded ? 0 : task.rewardPoints;

        const completedTask: TaskRecord = {
          ...task,
          status: 'completed',
          completedAt: nowIso,
          rewardApplied: true,
          xpAwarded: task.xpAwarded || xpGained,
          updatedAt: nowIso,
          syncStatus: 'local',
        };
        await db.tasks.put(completedTask);

        if (!alreadyRewarded) {
          await db.userProgress.put({
            id: 'default',
            pointsBalance: currentProgress.pointsBalance + pointsDelta,
            totalXp: currentProgress.totalXp + xpGained,
            updatedAt: nowIso,
            syncStatus: 'local',
          });

          await db.taskTransactions.put({
            id: generateId(),
            taskId: task.id,
            taskTitleSnapshot: task.title,
            type: 'reward',
            pointsDelta,
            xpDelta: xpGained,
            reason: 'Completed before deadline (IST)',
            timestamp: nowIso,
            syncStatus: 'local',
          });
        }

        return { task: completedTask, xpGained, pointsDelta };
      }

      // Deadline already passed -> Completed Late (no reward points, no XP, penalty preserved)
      const alreadyPenalized =
        task.penaltyApplied || existingTx.some((tx) => tx.type === 'penalty');
      let nextBalance = currentProgress.pointsBalance;

      if (!alreadyPenalized) {
        nextBalance -= task.penaltyPoints;
        await db.taskTransactions.put({
          id: generateId(),
          taskId: task.id,
          taskTitleSnapshot: task.title,
          type: 'penalty',
          pointsDelta: -task.penaltyPoints,
          xpDelta: 0,
          reason: 'Missed task deadline (IST)',
          timestamp: nowIso,
          syncStatus: 'local',
        });

        await db.userProgress.put({
          ...currentProgress,
          id: 'default',
          pointsBalance: nextBalance,
          updatedAt: nowIso,
          syncStatus: 'local',
        });
      }

      const lateTask: TaskRecord = {
        ...task,
        status: 'completed_late',
        completedAt: nowIso,
        penaltyApplied: true,
        updatedAt: nowIso,
        syncStatus: 'local',
      };
      await db.tasks.put(lateTask);

      await db.taskTransactions.put({
        id: generateId(),
        taskId: task.id,
        taskTitleSnapshot: task.title,
        type: 'completed_late',
        pointsDelta: 0,
        xpDelta: 0,
        reason: 'Completed after deadline (no reward awarded)',
        timestamp: nowIso,
        syncStatus: 'local',
      });

      return { task: lateTask, xpGained: 0, pointsDelta: 0 };
    },
  );
}

export async function deleteTask(id: string): Promise<void> {
  // Deleting a task preserves all historical taskTransactions and userProgress.
  await db.tasks.delete(id);
}

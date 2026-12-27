import { addDaysUTC, formatDateUTC, parseDateOnly } from '../../utils/dateUtils';

export interface StreakCalculationInput {
  startDate: Date;
  endDate?: Date | null;
  scheduledDaysOfWeek: number[]; // 0 (Sun) - 6 (Sat)
  completedDates: Date[];
  referenceDateStr: string; // YYYY-MM-DD in user's timezone
  allowOneDayRecovery?: boolean;
}

export interface StreakCalculationResult {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: Date | null;
  dailyConsistency: number;
  weeklyConsistency: number;
  recoveryCreditsUsed: number;
}

/**
 * Deterministic schedule- and timezone-aware streak calculator.
 * Walks scheduled occurrences from startDate to referenceDateStr.
 */
export const calculateHabitStreak = (input: StreakCalculationInput): StreakCalculationResult => {
  const scheduledSet = new Set(
    input.scheduledDaysOfWeek.length > 0 ? input.scheduledDaysOfWeek : [0, 1, 2, 3, 4, 5, 6]
  );

  const completedSet = new Set(input.completedDates.map((d) => formatDateUTC(d)));
  const start = parseDateOnly(formatDateUTC(input.startDate));
  const ref = parseDateOnly(input.referenceDateStr);
  const end = input.endDate && input.endDate < ref ? parseDateOnly(formatDateUTC(input.endDate)) : ref;

  if (end < start) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastCompletedDate: null,
      dailyConsistency: 0,
      weeklyConsistency: 0,
      recoveryCreditsUsed: 0,
    };
  }

  let totalScheduledDays = 0;
  let totalCompletedScheduledDays = 0;
  let runningStreak = 0;
  let longestStreak = 0;
  let lastCompletedStr: string | null = null;
  let recoveryUsed = 0;
  let consecutiveMissed = 0;

  // Track weekly buckets (ISO week key -> { scheduled, completed })
  const weeklyMap = new Map<string, { scheduled: number; completed: number }>();

  let cursor = new Date(start.getTime());
  while (cursor <= end) {
    const dateStr = formatDateUTC(cursor);
    const dayOfWeek = cursor.getUTCDay();
    const isScheduled = scheduledSet.has(dayOfWeek);
    const isCompleted = completedSet.has(dateStr);

    if (isScheduled) {
      totalScheduledDays += 1;

      const weekStart = addDaysUTC(cursor, -dayOfWeek);
      const weekKey = formatDateUTC(weekStart);
      const bucket = weeklyMap.get(weekKey) || { scheduled: 0, completed: 0 };
      bucket.scheduled += 1;

      if (isCompleted) {
        totalCompletedScheduledDays += 1;
        bucket.completed += 1;
        runningStreak += 1;
        consecutiveMissed = 0;
        lastCompletedStr = dateStr;
        if (runningStreak > longestStreak) {
          longestStreak = runningStreak;
        }
      } else {
        // Do not break streak on today if the user hasn't checked in yet today
        const isToday = dateStr === input.referenceDateStr;
        if (!isToday) {
          consecutiveMissed += 1;
          if (input.allowOneDayRecovery && consecutiveMissed === 1 && runningStreak > 0 && recoveryUsed === 0) {
            // Streak recovery: bridge a single missed scheduled day once
            recoveryUsed += 1;
          } else {
            runningStreak = 0;
          }
        }
      }

      weeklyMap.set(weekKey, bucket);
    } else if (isCompleted) {
      // Bonus completion on unscheduled day still updates lastCompletedDate
      lastCompletedStr = dateStr;
    }

    cursor = addDaysUTC(cursor, 1);
  }

  const dailyConsistency =
    totalScheduledDays > 0
      ? Math.round((totalCompletedScheduledDays / totalScheduledDays) * 1000) / 10
      : 0;

  let consistentWeeks = 0;
  for (const bucket of weeklyMap.values()) {
    if (bucket.scheduled > 0 && bucket.completed / bucket.scheduled >= 0.7) {
      consistentWeeks += 1;
    }
  }
  const weeklyConsistency =
    weeklyMap.size > 0 ? Math.round((consistentWeeks / weeklyMap.size) * 1000) / 10 : 0;

  return {
    currentStreak: runningStreak,
    longestStreak,
    lastCompletedDate: lastCompletedStr ? parseDateOnly(lastCompletedStr) : null,
    dailyConsistency,
    weeklyConsistency,
    recoveryCreditsUsed: recoveryUsed,
  };
};

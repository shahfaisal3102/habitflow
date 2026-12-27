import { prisma } from '../../database/prisma';
import { toLocalDateString } from '../../utils/dateUtils';
import { calculateHabitStreak } from './streaks.calculator';

export class StreaksService {
  async recalculateForHabit(habitId: string, userId: string) {
    const [habit, userSettings, entries] = await Promise.all([
      prisma.habit.findFirst({
        where: { id: habitId, userId, deletedAt: null },
        include: { schedules: { where: { isActive: true } } },
      }),
      prisma.userSetting.findUnique({ where: { userId } }),
      prisma.habitEntry.findMany({
        where: { habitId, userId, completed: true },
        orderBy: { scheduledDate: 'asc' },
      }),
    ]);

    if (!habit) {
      return null;
    }

    const timezone = userSettings?.timezone || 'UTC';
    const referenceDateStr = toLocalDateString(new Date(), timezone);
    const scheduledDaysOfWeek = habit.schedules[0]?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6];

    const result = calculateHabitStreak({
      startDate: habit.startDate,
      endDate: habit.endDate,
      scheduledDaysOfWeek,
      completedDates: entries.map((e) => e.scheduledDate),
      referenceDateStr,
      allowOneDayRecovery: true,
    });

    return prisma.habitStreak.upsert({
      where: { habitId },
      update: {
        currentStreak: result.currentStreak,
        longestStreak: result.longestStreak,
        lastCompletedDate: result.lastCompletedDate,
        dailyConsistency: result.dailyConsistency,
        weeklyConsistency: result.weeklyConsistency,
        recoveryCreditsUsed: result.recoveryCreditsUsed,
      },
      create: {
        habitId,
        currentStreak: result.currentStreak,
        longestStreak: result.longestStreak,
        lastCompletedDate: result.lastCompletedDate,
        dailyConsistency: result.dailyConsistency,
        weeklyConsistency: result.weeklyConsistency,
        recoveryCreditsUsed: result.recoveryCreditsUsed,
      },
    });
  }
}

export const streaksService = new StreaksService();

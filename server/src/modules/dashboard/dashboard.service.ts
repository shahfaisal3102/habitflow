import { prisma } from '../../database/prisma';
import { addDaysUTC, formatDateUTC, parseDateOnly, toLocalDateString } from '../../utils/dateUtils';

const MOTIVATIONAL_QUOTES = [
  'Small daily improvements over time lead to stunning results.',
  'Consistency beats intensity every single time.',
  'Every check-in is a vote for the person you are becoming.',
  'Momentum builds quietly—keep showing up today.',
  'Discipline is choosing between what you want now and what you want most.',
];

export class DashboardService {
  async getSummary(userId: string) {
    const settings = await prisma.userSetting.findUnique({ where: { userId } });
    const timezone = settings?.timezone || 'UTC';
    const todayStr = toLocalDateString(new Date(), timezone);
    const todayDate = parseDateOnly(todayStr);
    const weekStartDate = addDaysUTC(todayDate, -6);

    const [habits, todayEntries, weekEntries, recentActivity, upcomingReminders, userAchievements] =
      await Promise.all([
        prisma.habit.findMany({
          where: { userId, deletedAt: null, status: 'ACTIVE' },
          include: { streak: true, schedules: { where: { isActive: true } } },
        }),
        prisma.habitEntry.findMany({
          where: { userId, scheduledDate: todayDate },
        }),
        prisma.habitEntry.findMany({
          where: { userId, scheduledDate: { gte: weekStartDate, lte: todayDate }, completed: true },
        }),
        prisma.habitEntry.findMany({
          where: { userId },
          include: { habit: { select: { name: true, color: true, icon: true, unit: true } } },
          orderBy: { checkedInAt: 'desc' },
          take: 8,
        }),
        prisma.reminder.findMany({
          where: { userId, isEnabled: true },
          include: { habit: { select: { name: true, color: true } } },
          orderBy: { reminderTime: 'asc' },
          take: 5,
        }),
        prisma.userAchievement.findMany({
          where: { userId },
          include: { achievement: true },
          orderBy: { updatedAt: 'desc' },
          take: 4,
        }),
      ]);

    const todayDow = todayDate.getUTCDay();
    const scheduledToday = habits.filter((h) => {
      const days = h.schedules[0]?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6];
      return days.includes(todayDow);
    });

    const completedTodaySet = new Set(todayEntries.filter((e) => e.completed).map((e) => e.habitId));
    const completedToday = scheduledToday.filter((h) => completedTodaySet.has(h.id)).length;
    const pendingToday = Math.max(0, scheduledToday.length - completedToday);

    const currentStreak = habits.reduce((max, h) => Math.max(max, h.streak?.currentStreak ?? 0), 0);
    const longestStreak = habits.reduce((max, h) => Math.max(max, h.streak?.longestStreak ?? 0), 0);

    const totalPossibleWeek = Math.max(1, habits.length * 7);
    const weeklyCompletionRate = Math.min(
      100,
      Math.round((weekEntries.length / totalPossibleWeek) * 1000) / 10
    );

    const quoteIdx = todayDate.getUTCDate() % MOTIVATIONAL_QUOTES.length;

    return {
      stats: {
        totalHabits: habits.length,
        completedToday,
        pendingToday,
        currentStreak,
        longestStreak,
        weeklyCompletionRate,
      },
      recentActivity,
      upcomingReminders,
      achievementProgress: userAchievements,
      motivationalMessage: MOTIVATIONAL_QUOTES[quoteIdx],
    };
  }

  async getTodayHabits(userId: string) {
    const settings = await prisma.userSetting.findUnique({ where: { userId } });
    const timezone = settings?.timezone || 'UTC';
    const todayStr = toLocalDateString(new Date(), timezone);
    const todayDate = parseDateOnly(todayStr);
    const todayDow = todayDate.getUTCDay();

    const [habits, entries] = await Promise.all([
      prisma.habit.findMany({
        where: { userId, deletedAt: null, status: 'ACTIVE' },
        include: {
          category: true,
          streak: true,
          schedules: { where: { isActive: true } },
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.habitEntry.findMany({
        where: { userId, scheduledDate: todayDate },
      }),
    ]);

    const entryMap = new Map(entries.map((e) => [e.habitId, e]));

    return habits
      .filter((h) => {
        const days = h.schedules[0]?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6];
        return days.includes(todayDow);
      })
      .map((h) => ({
        ...h,
        todayEntry: entryMap.get(h.id) ?? null,
        scheduledDate: todayStr,
      }));
  }

  async getWeeklyProgress(userId: string) {
    const settings = await prisma.userSetting.findUnique({ where: { userId } });
    const timezone = settings?.timezone || 'UTC';
    const todayStr = toLocalDateString(new Date(), timezone);
    const todayDate = parseDateOnly(todayStr);
    const startDate = addDaysUTC(todayDate, -6);

    const [habits, entries] = await Promise.all([
      prisma.habit.findMany({
        where: { userId, deletedAt: null, status: 'ACTIVE' },
        include: { schedules: { where: { isActive: true } } },
      }),
      prisma.habitEntry.findMany({
        where: { userId, scheduledDate: { gte: startDate, lte: todayDate }, completed: true },
      }),
    ]);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = addDaysUTC(startDate, i);
      const dateStr = formatDateUTC(d);
      const dow = d.getUTCDay();
      const scheduled = habits.filter((h) => {
        const daysOfWeek = h.schedules[0]?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6];
        return daysOfWeek.includes(dow) && h.startDate <= d;
      }).length;
      const completed = entries.filter((e) => formatDateUTC(e.scheduledDate) === dateStr).length;
      const rate = scheduled > 0 ? Math.min(100, Math.round((completed / scheduled) * 100)) : 0;

      days.push({
        date: dateStr,
        day: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        scheduled,
        completed,
        rate,
      });
    }

    return days;
  }
}

export const dashboardService = new DashboardService();

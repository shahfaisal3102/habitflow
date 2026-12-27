import { prisma } from '../../database/prisma';
import { addDaysUTC, formatDateUTC, parseDateOnly, toLocalDateString } from '../../utils/dateUtils';

export class AnalyticsService {
  async getWeekly(userId: string) {
    const settings = await prisma.userSetting.findUnique({ where: { userId } });
    const timezone = settings?.timezone || 'UTC';
    const todayDate = parseDateOnly(toLocalDateString(new Date(), timezone));
    const startDate = addDaysUTC(todayDate, -6);

    const [habitsCount, entries] = await Promise.all([
      prisma.habit.count({ where: { userId, deletedAt: null, status: 'ACTIVE' } }),
      prisma.habitEntry.findMany({
        where: { userId, scheduledDate: { gte: startDate, lte: todayDate }, completed: true },
      }),
    ]);

    const series = [];
    for (let i = 0; i < 7; i++) {
      const d = addDaysUTC(startDate, i);
      const dateStr = formatDateUTC(d);
      const completed = entries.filter((e) => formatDateUTC(e.scheduledDate) === dateStr).length;
      const rate = habitsCount > 0 ? Math.min(100, Math.round((completed / habitsCount) * 100)) : 0;
      series.push({
        date: dateStr,
        label: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        completed,
        total: habitsCount,
        rate,
      });
    }
    return series;
  }

  async getMonthly(userId: string) {
    const settings = await prisma.userSetting.findUnique({ where: { userId } });
    const timezone = settings?.timezone || 'UTC';
    const todayDate = parseDateOnly(toLocalDateString(new Date(), timezone));
    const startDate = addDaysUTC(todayDate, -29);

    const [habitsCount, entries] = await Promise.all([
      prisma.habit.count({ where: { userId, deletedAt: null, status: 'ACTIVE' } }),
      prisma.habitEntry.findMany({
        where: { userId, scheduledDate: { gte: startDate, lte: todayDate }, completed: true },
      }),
    ]);

    const series = [];
    for (let i = 0; i < 30; i++) {
      const d = addDaysUTC(startDate, i);
      const dateStr = formatDateUTC(d);
      const completed = entries.filter((e) => formatDateUTC(e.scheduledDate) === dateStr).length;
      const rate = habitsCount > 0 ? Math.min(100, Math.round((completed / habitsCount) * 100)) : 0;
      series.push({
        date: dateStr,
        label: dateStr.slice(5),
        completed,
        total: habitsCount,
        rate,
      });
    }
    return series;
  }

  async getYearly(userId: string, year?: number) {
    const targetYear = year || new Date().getUTCFullYear();
    const start = new Date(Date.UTC(targetYear, 0, 1));
    const end = new Date(Date.UTC(targetYear, 11, 31));

    const entries = await prisma.habitEntry.findMany({
      where: { userId, completed: true, scheduledDate: { gte: start, lte: end } },
      select: { scheduledDate: true },
    });

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const counts = new Array(12).fill(0);
    for (const entry of entries) {
      counts[entry.scheduledDate.getUTCMonth()] += 1;
    }

    return monthNames.map((month, idx) => ({
      month,
      completions: counts[idx],
    }));
  }

  async getHabitAnalytics(userId: string) {
    const habits = await prisma.habit.findMany({
      where: { userId, deletedAt: null },
      include: {
        category: true,
        streak: true,
        _count: {
          select: {
            entries: { where: { completed: true } },
          },
        },
      },
    });

    const habitComparison = habits.map((h) => ({
      id: h.id,
      name: h.name,
      color: h.color,
      category: h.category?.name ?? 'Uncategorized',
      totalCompletions: h._count.entries,
      currentStreak: h.streak?.currentStreak ?? 0,
      longestStreak: h.streak?.longestStreak ?? 0,
      dailyConsistency: h.streak?.dailyConsistency ?? 0,
      weeklyConsistency: h.streak?.weeklyConsistency ?? 0,
    }));

    const sortedByConsistency = [...habitComparison].sort(
      (a, b) => b.dailyConsistency - a.dailyConsistency
    );

    const categoryMap = new Map<
      string,
      { category: string; color: string; habitCount: number; totalCompletions: number; avgConsistency: number }
    >();

    for (const h of habits) {
      const catName = h.category?.name ?? 'Uncategorized';
      const catColor = h.category?.color ?? '#818CF8';
      const current = categoryMap.get(catName) || {
        category: catName,
        color: catColor,
        habitCount: 0,
        totalCompletions: 0,
        avgConsistency: 0,
      };
      current.habitCount += 1;
      current.totalCompletions += h._count.entries;
      current.avgConsistency += h.streak?.dailyConsistency ?? 0;
      categoryMap.set(catName, current);
    }

    const categoryStats = Array.from(categoryMap.values()).map((c) => ({
      ...c,
      avgConsistency: c.habitCount > 0 ? Math.round((c.avgConsistency / c.habitCount) * 10) / 10 : 0,
    }));

    return {
      habitComparison,
      bestPerforming: sortedByConsistency.slice(0, 3),
      leastConsistent: [...sortedByConsistency].reverse().slice(0, 3),
      categoryStats,
    };
  }
}

export const analyticsService = new AnalyticsService();

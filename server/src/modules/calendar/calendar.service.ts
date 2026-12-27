import { prisma } from '../../database/prisma';
import { formatDateUTC } from '../../utils/dateUtils';

export class CalendarService {
  async getMonthCalendar(userId: string, year: number, month: number) {
    const start = new Date(Date.UTC(year, month - 1, 1));
    const end = new Date(Date.UTC(year, month, 0));

    const [habits, entries] = await Promise.all([
      prisma.habit.findMany({
        where: { userId, deletedAt: null, status: 'ACTIVE' },
        include: { schedules: { where: { isActive: true } } },
      }),
      prisma.habitEntry.findMany({
        where: {
          userId,
          scheduledDate: { gte: start, lte: end },
        },
        include: {
          habit: { select: { id: true, name: true, color: true, icon: true, targetValue: true, unit: true } },
        },
      }),
    ]);

    const daysInMonth = end.getUTCDate();
    const days = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(Date.UTC(year, month - 1, day));
      const dateStr = formatDateUTC(date);
      const dow = date.getUTCDay();

      const scheduledHabits = habits.filter((h) => {
        const dows = h.schedules[0]?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6];
        return dows.includes(dow) && h.startDate <= date && (!h.endDate || h.endDate >= date);
      });

      const dayEntries = entries.filter((e) => formatDateUTC(e.scheduledDate) === dateStr);
      const completedCount = dayEntries.filter((e) => e.completed).length;
      const scheduledCount = scheduledHabits.length;

      days.push({
        date: dateStr,
        scheduledCount,
        completedCount,
        missedCount: Math.max(0, scheduledCount - completedCount),
        completionRate:
          scheduledCount > 0 ? Math.min(100, Math.round((completedCount / scheduledCount) * 100)) : 0,
        entries: dayEntries,
      });
    }

    return { year, month, days };
  }

  async getYearHeatmap(userId: string, year: number) {
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year, 11, 31));

    const entries = await prisma.habitEntry.findMany({
      where: {
        userId,
        completed: true,
        scheduledDate: { gte: start, lte: end },
      },
      select: { scheduledDate: true },
    });

    const countByDate = new Map<string, number>();
    for (const entry of entries) {
      const key = formatDateUTC(entry.scheduledDate);
      countByDate.set(key, (countByDate.get(key) ?? 0) + 1);
    }

    const heatmap: Array<{ date: string; count: number; level: number }> = [];
    const cursor = new Date(start.getTime());
    while (cursor <= end) {
      const key = formatDateUTC(cursor);
      const count = countByDate.get(key) ?? 0;
      const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
      heatmap.push({ date: key, count, level });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return { year, totalCompletions: entries.length, heatmap };
  }
}

export const calendarService = new CalendarService();

import cron, { ScheduledTask } from 'node-cron';
import { prisma } from '../../database/prisma';

let reminderJob: ScheduledTask | null = null;

const getTimeAndDayInTimezone = (date: Date, timezone: string) => {
  try {
    const timeStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);

    const weekdayStr = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
    }).format(date);

    const map: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    return { timeStr, dayOfWeek: map[weekdayStr] ?? date.getUTCDay() };
  } catch {
    return {
      timeStr: date.toISOString().slice(11, 16),
      dayOfWeek: date.getUTCDay(),
    };
  }
};

export const processDueReminders = async (now = new Date()): Promise<number> => {
  const activeReminders = await prisma.reminder.findMany({
    where: {
      isEnabled: true,
      habit: { deletedAt: null, status: 'ACTIVE' },
    },
    include: {
      habit: { select: { name: true } },
    },
  });

  let triggeredCount = 0;
  for (const reminder of activeReminders) {
    const { timeStr, dayOfWeek } = getTimeAndDayInTimezone(now, reminder.timezone);
    if (!reminder.daysOfWeek.includes(dayOfWeek) || reminder.reminderTime !== timeStr) {
      continue;
    }

    // Prevent triggering more than once within the same minute
    if (
      reminder.lastTriggeredAt &&
      now.getTime() - reminder.lastTriggeredAt.getTime() < 60_000
    ) {
      continue;
    }

    await prisma.$transaction([
      prisma.notification.create({
        data: {
          userId: reminder.userId,
          type: 'REMINDER',
          title: reminder.title,
          message: reminder.message || `Reminder for habit: ${reminder.habit.name}`,
          metadata: { habitId: reminder.habitId, reminderId: reminder.id },
        },
      }),
      prisma.reminder.update({
        where: { id: reminder.id },
        data: { lastTriggeredAt: now },
      }),
    ]);

    triggeredCount += 1;
  }

  return triggeredCount;
};

export const startReminderScheduler = (): void => {
  if (reminderJob) return;
  reminderJob = cron.schedule('* * * * *', async () => {
    try {
      await processDueReminders();
    } catch (err) {
      console.error('[ReminderScheduler Error]', err);
    }
  });
};

export const stopReminderScheduler = (): void => {
  if (reminderJob) {
    reminderJob.stop();
    reminderJob = null;
  }
};

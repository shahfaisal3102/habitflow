import { AppError } from '../../common/appError';
import { prisma } from '../../database/prisma';

export class RemindersService {
  async list(userId: string) {
    return prisma.reminder.findMany({
      where: { userId },
      include: {
        habit: { select: { id: true, name: true, color: true, icon: true } },
      },
      orderBy: { reminderTime: 'asc' },
    });
  }

  async create(
    userId: string,
    body: {
      habitId: string;
      title: string;
      message?: string | null;
      reminderTime: string;
      daysOfWeek: number[];
      timezone?: string;
      isEnabled?: boolean;
    }
  ) {
    const habit = await prisma.habit.findFirst({
      where: { id: body.habitId, userId, deletedAt: null },
    });
    if (!habit) {
      throw new AppError('Habit not found', 404);
    }

    return prisma.reminder.create({
      data: {
        userId,
        habitId: body.habitId,
        title: body.title,
        message: body.message ?? null,
        reminderTime: body.reminderTime,
        daysOfWeek: body.daysOfWeek,
        timezone: body.timezone || 'UTC',
        isEnabled: body.isEnabled ?? true,
      },
      include: { habit: { select: { id: true, name: true, color: true } } },
    });
  }

  async update(
    userId: string,
    id: string,
    body: {
      title?: string;
      message?: string | null;
      reminderTime?: string;
      daysOfWeek?: number[];
      timezone?: string;
      isEnabled?: boolean;
    }
  ) {
    const existing = await prisma.reminder.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new AppError('Reminder not found', 404);
    }

    return prisma.reminder.update({
      where: { id },
      data: body,
      include: { habit: { select: { id: true, name: true, color: true } } },
    });
  }

  async remove(userId: string, id: string) {
    const existing = await prisma.reminder.findFirst({ where: { id, userId } });
    if (!existing) {
      throw new AppError('Reminder not found', 404);
    }
    await prisma.reminder.delete({ where: { id } });
  }
}

export const remindersService = new RemindersService();

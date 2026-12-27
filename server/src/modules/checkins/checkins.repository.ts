import { prisma } from '../../database/prisma';

export class CheckinsRepository {
  async findHabitForUser(habitId: string, userId: string) {
    return prisma.habit.findFirst({
      where: { id: habitId, userId, deletedAt: null },
    });
  }

  async findByHabitAndDate(habitId: string, scheduledDate: Date) {
    return prisma.habitEntry.findUnique({
      where: {
        habitId_scheduledDate: {
          habitId,
          scheduledDate,
        },
      },
    });
  }

  async findByIdForUser(entryId: string, userId: string) {
    return prisma.habitEntry.findFirst({
      where: { id: entryId, userId },
      include: { habit: true },
    });
  }

  async listByHabit(habitId: string, userId: string, limit = 60) {
    return prisma.habitEntry.findMany({
      where: { habitId, userId },
      orderBy: { scheduledDate: 'desc' },
      take: limit,
    });
  }

  async createEntry(data: {
    habitId: string;
    userId: string;
    scheduledDate: Date;
    completed: boolean;
    value: number;
    notes?: string | null;
    mood?: number | null;
    energy?: number | null;
  }) {
    return prisma.habitEntry.create({
      data,
    });
  }

  async updateEntry(
    id: string,
    data: {
      completed?: boolean;
      value?: number;
      notes?: string | null;
      mood?: number | null;
      energy?: number | null;
    }
  ) {
    return prisma.habitEntry.update({
      where: { id },
      data,
    });
  }

  async deleteEntry(id: string) {
    return prisma.habitEntry.delete({
      where: { id },
    });
  }
}

export const checkinsRepository = new CheckinsRepository();

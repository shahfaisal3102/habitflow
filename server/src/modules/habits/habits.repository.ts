import { HabitFrequency, HabitStatus, HabitType, Prisma } from '@prisma/client';
import { prisma } from '../../database/prisma';

export interface HabitListParams {
  userId: string;
  search?: string;
  status?: 'ACTIVE' | 'ARCHIVED' | 'PAUSED' | 'ALL';
  categoryId?: string;
  type?: HabitType;
  frequency?: HabitFrequency;
  sortBy: 'createdAt' | 'name' | 'targetValue';
  sortOrder: 'asc' | 'desc';
  page: number;
  limit: number;
}

export class HabitsRepository {
  async findMany(params: HabitListParams) {
    const where: Prisma.HabitWhereInput = {
      userId: params.userId,
      deletedAt: null,
      ...(params.status && params.status !== 'ALL' ? { status: params.status as HabitStatus } : {}),
      ...(params.categoryId ? { categoryId: params.categoryId } : {}),
      ...(params.type ? { type: params.type } : {}),
      ...(params.frequency ? { frequency: params.frequency } : {}),
      ...(params.search
        ? {
            OR: [
              { name: { contains: params.search, mode: 'insensitive' } },
              { description: { contains: params.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const skip = (params.page - 1) * params.limit;
    const [items, total] = await Promise.all([
      prisma.habit.findMany({
        where,
        include: {
          category: true,
          schedules: { where: { isActive: true } },
          streak: true,
          reminders: { where: { isEnabled: true } },
        },
        orderBy: { [params.sortBy]: params.sortOrder },
        skip,
        take: params.limit,
      }),
      prisma.habit.count({ where }),
    ]);

    return { items, total };
  }

  async findByIdForUser(id: string, userId: string) {
    return prisma.habit.findFirst({
      where: { id, userId, deletedAt: null },
      include: {
        category: true,
        schedules: { where: { isActive: true } },
        streak: true,
        reminders: true,
        entries: {
          orderBy: { scheduledDate: 'desc' },
          take: 30,
        },
      },
    });
  }

  async createWithDefaults(data: {
    userId: string;
    name: string;
    description?: string | null;
    categoryId?: string | null;
    type: HabitType;
    icon: string;
    color: string;
    frequency: HabitFrequency;
    targetValue: number;
    unit: string;
    startDate: Date;
    endDate?: Date | null;
    daysOfWeek: number[];
    timesPerDay: number;
    timeOfDay?: string | null;
    reminderTime?: string | null;
    timezone: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const habit = await tx.habit.create({
        data: {
          userId: data.userId,
          name: data.name,
          description: data.description,
          categoryId: data.categoryId,
          type: data.type,
          icon: data.icon,
          color: data.color,
          frequency: data.frequency,
          targetValue: data.targetValue,
          unit: data.unit,
          startDate: data.startDate,
          endDate: data.endDate,
          schedules: {
            create: {
              daysOfWeek: data.daysOfWeek,
              timesPerDay: data.timesPerDay,
              timeOfDay: data.timeOfDay,
            },
          },
          streak: {
            create: {
              currentStreak: 0,
              longestStreak: 0,
            },
          },
        },
        include: {
          category: true,
          schedules: true,
          streak: true,
        },
      });

      if (data.reminderTime) {
        await tx.reminder.create({
          data: {
            userId: data.userId,
            habitId: habit.id,
            title: `Reminder: ${habit.name}`,
            message: `Time to complete ${habit.name}`,
            reminderTime: data.reminderTime,
            daysOfWeek: data.daysOfWeek,
            timezone: data.timezone,
          },
        });
      }

      return habit;
    });
  }

  async updateHabit(
    id: string,
    data: {
      name?: string;
      description?: string | null;
      categoryId?: string | null;
      type?: HabitType;
      icon?: string;
      color?: string;
      frequency?: HabitFrequency;
      targetValue?: number;
      unit?: string;
      startDate?: Date;
      endDate?: Date | null;
      status?: HabitStatus;
      archivedAt?: Date | null;
      daysOfWeek?: number[];
      timesPerDay?: number;
      timeOfDay?: string | null;
    }
  ) {
    const { daysOfWeek, timesPerDay, timeOfDay, ...habitData } = data;

    return prisma.$transaction(async (tx) => {
      if (daysOfWeek || timesPerDay !== undefined || timeOfDay !== undefined) {
        const existingSchedule = await tx.habitSchedule.findFirst({
          where: { habitId: id, isActive: true },
        });
        if (existingSchedule) {
          await tx.habitSchedule.update({
            where: { id: existingSchedule.id },
            data: {
              ...(daysOfWeek ? { daysOfWeek } : {}),
              ...(timesPerDay !== undefined ? { timesPerDay } : {}),
              ...(timeOfDay !== undefined ? { timeOfDay } : {}),
            },
          });
        }
      }

      return tx.habit.update({
        where: { id },
        data: habitData,
        include: {
          category: true,
          schedules: { where: { isActive: true } },
          streak: true,
        },
      });
    });
  }

  async softDelete(id: string) {
    return prisma.habit.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: HabitStatus.ARCHIVED,
      },
    });
  }
}

export const habitsRepository = new HabitsRepository();

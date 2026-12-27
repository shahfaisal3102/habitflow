import { HabitFrequency, HabitStatus, HabitType } from '@prisma/client';
import { AppError } from '../../common/appError';
import { usersRepository } from '../users/users.repository';
import { HabitListParams, HabitsRepository, habitsRepository } from './habits.repository';

export class HabitsService {
  constructor(private readonly repo: HabitsRepository = habitsRepository) {}

  async list(params: HabitListParams) {
    const { items, total } = await this.repo.findMany(params);
    return {
      items,
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }

  async getById(userId: string, habitId: string) {
    const habit = await this.repo.findByIdForUser(habitId, userId);
    if (!habit) {
      throw new AppError('Habit not found', 404);
    }
    return habit;
  }

  async create(
    userId: string,
    body: {
      name: string;
      description?: string | null;
      categoryId?: string | null;
      type: HabitType;
      icon?: string;
      color?: string;
      frequency: HabitFrequency;
      targetValue?: number;
      unit?: string;
      startDate?: string;
      endDate?: string | null;
      daysOfWeek?: number[];
      timesPerDay?: number;
      timeOfDay?: string | null;
      reminderTime?: string | null;
    }
  ) {
    const user = await usersRepository.findById(userId);
    const timezone = user?.settings?.timezone || 'UTC';

    const startDate = body.startDate ? new Date(body.startDate) : new Date();
    startDate.setUTCHours(0, 0, 0, 0);

    const endDate = body.endDate ? new Date(body.endDate) : null;
    if (endDate) endDate.setUTCHours(0, 0, 0, 0);

    return this.repo.createWithDefaults({
      userId,
      name: body.name,
      description: body.description ?? null,
      categoryId: body.categoryId ?? null,
      type: body.type,
      icon: body.icon || 'check',
      color: body.color || '#818CF8',
      frequency: body.frequency,
      targetValue: body.type === 'BOOLEAN' ? 1 : body.targetValue ?? 1,
      unit: body.unit || (body.type === 'DURATION' ? 'minutes' : 'times'),
      startDate,
      endDate,
      daysOfWeek: body.daysOfWeek || [0, 1, 2, 3, 4, 5, 6],
      timesPerDay: body.timesPerDay ?? 1,
      timeOfDay: body.timeOfDay ?? null,
      reminderTime: body.reminderTime ?? null,
      timezone,
    });
  }

  async update(
    userId: string,
    habitId: string,
    body: {
      name?: string;
      description?: string | null;
      categoryId?: string | null;
      type?: HabitType;
      icon?: string;
      color?: string;
      frequency?: HabitFrequency;
      targetValue?: number;
      unit?: string;
      startDate?: string;
      endDate?: string | null;
      status?: HabitStatus;
      daysOfWeek?: number[];
      timesPerDay?: number;
      timeOfDay?: string | null;
    }
  ) {
    const existing = await this.repo.findByIdForUser(habitId, userId);
    if (!existing) {
      throw new AppError('Habit not found', 404);
    }

    const startDate = body.startDate ? new Date(body.startDate) : undefined;
    if (startDate) startDate.setUTCHours(0, 0, 0, 0);

    const endDate = body.endDate === null ? null : body.endDate ? new Date(body.endDate) : undefined;
    if (endDate) endDate.setUTCHours(0, 0, 0, 0);

    const archivedAt =
      body.status === 'ARCHIVED' ? new Date() : body.status === 'ACTIVE' ? null : undefined;

    return this.repo.updateHabit(habitId, {
      ...body,
      startDate,
      endDate,
      archivedAt,
    });
  }

  async remove(userId: string, habitId: string) {
    const existing = await this.repo.findByIdForUser(habitId, userId);
    if (!existing) {
      throw new AppError('Habit not found', 404);
    }
    await this.repo.softDelete(habitId);
  }
}

export const habitsService = new HabitsService();

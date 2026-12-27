import { AppError } from '../../common/appError';
import { parseDateOnly, toLocalDateString } from '../../utils/dateUtils';
import { streaksService } from '../streaks/streaks.service';
import { usersRepository } from '../users/users.repository';
import { CheckinsRepository, checkinsRepository } from './checkins.repository';

export class CheckinsService {
  constructor(private readonly repo: CheckinsRepository = checkinsRepository) {}

  async createCheckin(
    userId: string,
    habitId: string,
    body: {
      scheduledDate?: string;
      completed?: boolean;
      value?: number;
      notes?: string | null;
      mood?: number | null;
      energy?: number | null;
    }
  ) {
    const habit = await this.repo.findHabitForUser(habitId, userId);
    if (!habit) {
      throw new AppError('Habit not found', 404);
    }

    const user = await usersRepository.findById(userId);
    const timezone = user?.settings?.timezone || 'UTC';
    const dateStr = body.scheduledDate || toLocalDateString(new Date(), timezone);
    const scheduledDate = parseDateOnly(dateStr);

    const existing = await this.repo.findByHabitAndDate(habitId, scheduledDate);
    if (existing) {
      throw new AppError(
        `Check-in already exists for ${dateStr}. Use PATCH /check-ins/${existing.id} to update it.`,
        409
      );
    }

    const value = body.value ?? (body.completed === false ? 0 : habit.targetValue);
    const completed =
      body.completed !== undefined
        ? body.completed
        : habit.type === 'BOOLEAN'
          ? value >= 1
          : value >= habit.targetValue;

    const entry = await this.repo.createEntry({
      habitId,
      userId,
      scheduledDate,
      completed,
      value,
      notes: body.notes ?? null,
      mood: body.mood ?? null,
      energy: body.energy ?? null,
    });

    const streak = await streaksService.recalculateForHabit(habitId, userId);
    return { entry, streak };
  }

  async listCheckins(userId: string, habitId: string) {
    const habit = await this.repo.findHabitForUser(habitId, userId);
    if (!habit) {
      throw new AppError('Habit not found', 404);
    }
    return this.repo.listByHabit(habitId, userId);
  }

  async updateCheckin(
    userId: string,
    entryId: string,
    body: {
      completed?: boolean;
      value?: number;
      notes?: string | null;
      mood?: number | null;
      energy?: number | null;
    }
  ) {
    const existing = await this.repo.findByIdForUser(entryId, userId);
    if (!existing) {
      throw new AppError('Check-in not found', 404);
    }

    const nextValue = body.value !== undefined ? body.value : existing.value;
    const nextCompleted =
      body.completed !== undefined
        ? body.completed
        : body.value !== undefined
          ? nextValue >= existing.habit.targetValue
          : existing.completed;

    const entry = await this.repo.updateEntry(entryId, {
      completed: nextCompleted,
      value: nextValue,
      notes: body.notes !== undefined ? body.notes : existing.notes,
      mood: body.mood !== undefined ? body.mood : existing.mood,
      energy: body.energy !== undefined ? body.energy : existing.energy,
    });

    const streak = await streaksService.recalculateForHabit(existing.habitId, userId);
    return { entry, streak };
  }

  async deleteCheckin(userId: string, entryId: string) {
    const existing = await this.repo.findByIdForUser(entryId, userId);
    if (!existing) {
      throw new AppError('Check-in not found', 404);
    }

    await this.repo.deleteEntry(entryId);
    const streak = await streaksService.recalculateForHabit(existing.habitId, userId);
    return { streak };
  }
}

export const checkinsService = new CheckinsService();

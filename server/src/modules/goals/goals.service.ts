import { GoalStatus } from '@prisma/client';
import { AppError } from '../../common/appError';
import { prisma } from '../../database/prisma';

export class GoalsService {
  async list(userId: string) {
    const goals = await prisma.goal.findMany({
      where: { userId },
      include: {
        habits: {
          include: {
            habit: {
              include: { streak: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return goals.map((goal) => {
      const linkedHabits = goal.habits.map((gh) => gh.habit);
      const maxStreak = linkedHabits.reduce(
        (max, h) => Math.max(max, h.streak?.currentStreak ?? 0),
        0
      );
      const progressPercent = Math.min(
        100,
        Math.round((maxStreak / Math.max(1, goal.targetDays)) * 100)
      );
      return {
        ...goal,
        progressPercent,
        currentDays: maxStreak,
      };
    });
  }

  async create(
    userId: string,
    body: {
      title: string;
      description?: string | null;
      targetDays: number;
      startDate?: string;
      endDate?: string | null;
      habitIds: string[];
    }
  ) {
    const startDate = body.startDate ? new Date(body.startDate) : new Date();
    startDate.setUTCHours(0, 0, 0, 0);

    const endDate = body.endDate ? new Date(body.endDate) : null;
    if (endDate) endDate.setUTCHours(0, 0, 0, 0);

    return prisma.goal.create({
      data: {
        userId,
        title: body.title,
        description: body.description ?? null,
        targetDays: body.targetDays,
        startDate,
        endDate,
        habits: {
          create: body.habitIds.map((habitId) => ({ habitId })),
        },
      },
      include: {
        habits: { include: { habit: true } },
      },
    });
  }

  async update(
    userId: string,
    goalId: string,
    body: {
      title?: string;
      description?: string | null;
      targetDays?: number;
      status?: GoalStatus;
      habitIds?: string[];
    }
  ) {
    const existing = await prisma.goal.findFirst({ where: { id: goalId, userId } });
    if (!existing) {
      throw new AppError('Goal not found', 404);
    }

    return prisma.$transaction(async (tx) => {
      if (body.habitIds) {
        await tx.goalHabit.deleteMany({ where: { goalId } });
        if (body.habitIds.length > 0) {
          await tx.goalHabit.createMany({
            data: body.habitIds.map((habitId) => ({ goalId, habitId })),
          });
        }
      }

      return tx.goal.update({
        where: { id: goalId },
        data: {
          ...(body.title !== undefined ? { title: body.title } : {}),
          ...(body.description !== undefined ? { description: body.description } : {}),
          ...(body.targetDays !== undefined ? { targetDays: body.targetDays } : {}),
          ...(body.status !== undefined ? { status: body.status } : {}),
        },
        include: { habits: { include: { habit: true } } },
      });
    });
  }

  async remove(userId: string, goalId: string) {
    const existing = await prisma.goal.findFirst({ where: { id: goalId, userId } });
    if (!existing) {
      throw new AppError('Goal not found', 404);
    }
    await prisma.goal.delete({ where: { id: goalId } });
  }
}

export const goalsService = new GoalsService();

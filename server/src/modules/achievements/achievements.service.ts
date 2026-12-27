import { prisma } from '../../database/prisma';

export class AchievementsService {
  async getUserAchievements(userId: string) {
    const [allAchievements, userAchievements, totalCheckins, streaks] = await Promise.all([
      prisma.achievement.findMany({ orderBy: { targetValue: 'asc' } }),
      prisma.userAchievement.findMany({ where: { userId } }),
      prisma.habitEntry.count({ where: { userId, completed: true } }),
      prisma.habitStreak.findMany({
        where: { habit: { userId, deletedAt: null } },
      }),
    ]);

    const maxStreak = streaks.reduce((m, s) => Math.max(m, s.longestStreak), 0);
    const avgConsistency =
      streaks.length > 0
        ? Math.round((streaks.reduce((sum, s) => sum + s.dailyConsistency, 0) / streaks.length) * 10) / 10
        : 0;

    const unlockedMap = new Map(userAchievements.map((ua) => [ua.achievementId, ua]));

    const items = allAchievements.map((ach) => {
      let currentProgress = 0;
      if (ach.code === 'FIRST_CHECKIN') currentProgress = Math.min(1, totalCheckins);
      else if (ach.code === 'STREAK_7') currentProgress = Math.min(7, maxStreak);
      else if (ach.code === 'STREAK_30') currentProgress = Math.min(30, maxStreak);
      else if (ach.code === 'CONSISTENCY_90') currentProgress = Math.min(90, Math.round(avgConsistency));
      else currentProgress = unlockedMap.get(ach.id)?.progress ?? 0;

      const unlocked =
        Boolean(unlockedMap.get(ach.id)?.unlockedAt) || currentProgress >= ach.targetValue;

      return {
        ...ach,
        progress: currentProgress,
        unlocked,
        unlockedAt: unlockedMap.get(ach.id)?.unlockedAt ?? (unlocked ? new Date() : null),
      };
    });

    return {
      consistencyScore: avgConsistency,
      maxStreak,
      totalCheckins,
      achievements: items,
    };
  }
}

export const achievementsService = new AchievementsService();

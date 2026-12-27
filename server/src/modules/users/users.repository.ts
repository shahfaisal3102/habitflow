import { ThemeMode } from '@prisma/client';
import { prisma } from '../../database/prisma';

export class UsersRepository {
  async findById(id: string) {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: { settings: true },
    });
  }

  async updateProfile(id: string, data: { fullName?: string; avatarUrl?: string | null }) {
    return prisma.user.update({
      where: { id },
      data,
      include: { settings: true },
    });
  }

  async updatePassword(id: string, passwordHash: string) {
    return prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  }

  async upsertSettings(
    userId: string,
    data: {
      theme?: ThemeMode;
      timezone?: string;
      emailNotifications?: boolean;
      inAppNotifications?: boolean;
      weeklySummaryEnabled?: boolean;
      weekStartsOn?: number;
    }
  ) {
    return prisma.userSetting.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        ...data,
      },
    });
  }

  async softDeleteUser(id: string) {
    return prisma.$transaction([
      prisma.user.update({
        where: { id },
        data: { deletedAt: new Date(), isActive: false },
      }),
      prisma.refreshToken.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
  }
}

export const usersRepository = new UsersRepository();

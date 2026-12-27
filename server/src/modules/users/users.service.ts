import { ThemeMode } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { AppError } from '../../common/appError';
import { UsersRepository, usersRepository } from './users.repository';

export class UsersService {
  constructor(private readonly repo: UsersRepository = usersRepository) {}

  async getProfile(userId: string) {
    const user = await this.repo.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      settings: user.settings,
      createdAt: user.createdAt,
    };
  }

  async updateProfile(userId: string, data: { fullName?: string; avatarUrl?: string | null }) {
    const user = await this.repo.updateProfile(userId, data);
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      settings: user.settings,
      createdAt: user.createdAt,
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.repo.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', 400);
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.repo.updatePassword(userId, passwordHash);
  }

  async getSettings(userId: string) {
    const user = await this.repo.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user.settings ?? (await this.repo.upsertSettings(userId, {}));
  }

  async updateSettings(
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
    return this.repo.upsertSettings(userId, data);
  }

  async deleteAccount(userId: string) {
    await this.repo.softDeleteUser(userId);
  }
}

export const usersService = new UsersService();

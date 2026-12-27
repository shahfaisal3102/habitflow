import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../../common/appError';
import { hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { AuthRepository, authRepository } from './auth.repository';

export interface SafeUserDto {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: 'USER' | 'ADMIN';
  settings: {
    theme: string;
    timezone: string;
    emailNotifications: boolean;
    inAppNotifications: boolean;
    weeklySummaryEnabled: boolean;
    weekStartsOn: number;
  } | null;
  createdAt: Date;
}

const toSafeUser = (user: {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
  settings?: {
    theme: string;
    timezone: string;
    emailNotifications: boolean;
    inAppNotifications: boolean;
    weeklySummaryEnabled: boolean;
    weekStartsOn: number;
  } | null;
}): SafeUserDto => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  avatarUrl: user.avatarUrl,
  role: user.role,
  settings: user.settings
    ? {
        theme: user.settings.theme,
        timezone: user.settings.timezone,
        emailNotifications: user.settings.emailNotifications,
        inAppNotifications: user.settings.inAppNotifications,
        weeklySummaryEnabled: user.settings.weeklySummaryEnabled,
        weekStartsOn: user.settings.weekStartsOn,
      }
    : null,
  createdAt: user.createdAt,
});

export class AuthService {
  constructor(private readonly repo: AuthRepository = authRepository) {}

  private async issueTokenPair(
    user: { id: string; email: string; role: 'USER' | 'ADMIN' },
    meta?: { userAgent?: string; ipAddress?: string }
  ) {
    const tokenId = uuidv4();
    const accessToken = signAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = signRefreshToken({
      sub: user.id,
      jti: tokenId,
    });

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.repo.saveRefreshToken({
      id: tokenId,
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt,
      userAgent: meta?.userAgent,
      ipAddress: meta?.ipAddress,
    });

    return { accessToken, refreshToken, tokenId };
  }

  async register(
    input: { email: string; password: string; fullName: string; timezone?: string },
    meta?: { userAgent?: string; ipAddress?: string }
  ) {
    const existing = await this.repo.findUserByEmail(input.email);
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.repo.createUser({
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      timezone: input.timezone || 'UTC',
    });

    const tokens = await this.issueTokenPair(user, meta);
    return {
      user: toSafeUser(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(
    input: { email: string; password: string },
    meta?: { userAgent?: string; ipAddress?: string }
  ) {
    const user = await this.repo.findUserByEmail(input.email);
    if (!user || user.deletedAt || !user.isActive) {
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const tokens = await this.issueTokenPair(user, meta);
    return {
      user: toSafeUser(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async refresh(refreshToken: string, meta?: { userAgent?: string; ipAddress?: string }) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const stored = await this.repo.findRefreshTokenByHash(hashToken(refreshToken));
    if (!stored || stored.userId !== payload.sub) {
      throw new AppError('Refresh token not recognized', 401);
    }

    if (stored.revokedAt) {
      // Reuse detected: revoke all active sessions for this user
      await this.repo.revokeAllUserRefreshTokens(stored.userId);
      throw new AppError('Refresh token reuse detected. All sessions revoked.', 401);
    }

    if (stored.expiresAt <= new Date()) {
      throw new AppError('Refresh token has expired', 401);
    }

    const newTokens = await this.issueTokenPair(stored.user, meta);
    await this.repo.revokeRefreshToken(stored.id, newTokens.tokenId);

    return {
      user: toSafeUser(stored.user),
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
    };
  }

  async logout(userId?: string, refreshToken?: string) {
    if (refreshToken) {
      const stored = await this.repo.findRefreshTokenByHash(hashToken(refreshToken));
      if (stored && !stored.revokedAt) {
        await this.repo.revokeRefreshToken(stored.id);
      }
      return;
    }
    if (userId) {
      await this.repo.revokeAllUserRefreshTokens(userId);
    }
  }

  async forgotPassword(email: string) {
    const user = await this.repo.findUserByEmail(email);
    if (!user || user.deletedAt) {
      // Prevent user enumeration
      return {
        message: 'If an account exists with that email, a password reset link has been generated.',
      };
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
    await this.repo.setPasswordResetToken(user.id, tokenHash, expiresAt);

    return {
      message: 'If an account exists with that email, a password reset link has been generated.',
      ...(process.env.NODE_ENV !== 'production' ? { resetToken: rawToken } : {}),
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.repo.findUserByResetTokenHash(hashToken(token));
    if (!user) {
      throw new AppError('Invalid or expired password reset token', 400);
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.repo.updatePasswordAndClearReset(user.id, passwordHash);
  }
}

export const authService = new AuthService();

import { prisma } from '../../database/prisma';

export class AuthRepository {
  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { settings: true },
    });
  }

  async findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { settings: true },
    });
  }

  async createUser(data: {
    email: string;
    passwordHash: string;
    fullName: string;
    timezone: string;
  }) {
    return prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash: data.passwordHash,
        fullName: data.fullName,
        settings: {
          create: {
            timezone: data.timezone,
          },
        },
      },
      include: { settings: true },
    });
  }

  async saveRefreshToken(data: {
    id?: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent?: string;
    ipAddress?: string;
  }) {
    return prisma.refreshToken.create({ data });
  }

  async findRefreshTokenByHash(tokenHash: string) {
    return prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { include: { settings: true } } },
    });
  }

  async revokeRefreshToken(id: string, replacedBy?: string) {
    return prisma.refreshToken.update({
      where: { id },
      data: {
        revokedAt: new Date(),
        replacedBy: replacedBy ?? null,
      },
    });
  }

  async revokeAllUserRefreshTokens(userId: string) {
    return prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async setPasswordResetToken(userId: string, resetTokenHash: string, expiresAt: Date) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        resetTokenHash,
        resetTokenExpiresAt: expiresAt,
      },
    });
  }

  async findUserByResetTokenHash(resetTokenHash: string) {
    return prisma.user.findFirst({
      where: {
        resetTokenHash,
        resetTokenExpiresAt: { gt: new Date() },
        deletedAt: null,
      },
    });
  }

  async updatePasswordAndClearReset(userId: string, passwordHash: string) {
    return prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: {
          passwordHash,
          resetTokenHash: null,
          resetTokenExpiresAt: null,
        },
      }),
      prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
  }
}

export const authRepository = new AuthRepository();

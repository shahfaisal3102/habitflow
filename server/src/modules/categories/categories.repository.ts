import { prisma } from '../../database/prisma';

export class CategoriesRepository {
  async listForUser(userId: string) {
    return prisma.habitCategory.findMany({
      where: {
        OR: [{ userId: null, isDefault: true }, { userId }],
      },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });
  }

  async findByIdForUser(id: string, userId: string) {
    return prisma.habitCategory.findFirst({
      where: { id, userId },
    });
  }

  async create(userId: string, data: { name: string; color: string; icon: string }) {
    return prisma.habitCategory.create({
      data: {
        userId,
        ...data,
        isDefault: false,
      },
    });
  }

  async update(id: string, data: { name?: string; color?: string; icon?: string }) {
    return prisma.habitCategory.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return prisma.habitCategory.delete({
      where: { id },
    });
  }
}

export const categoriesRepository = new CategoriesRepository();

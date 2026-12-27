import { AppError } from '../../common/appError';
import { CategoriesRepository, categoriesRepository } from './categories.repository';

export class CategoriesService {
  constructor(private readonly repo: CategoriesRepository = categoriesRepository) {}

  async list(userId: string) {
    return this.repo.listForUser(userId);
  }

  async create(userId: string, data: { name: string; color: string; icon: string }) {
    return this.repo.create(userId, data);
  }

  async update(userId: string, id: string, data: { name?: string; color?: string; icon?: string }) {
    const existing = await this.repo.findByIdForUser(id, userId);
    if (!existing) {
      throw new AppError('Category not found or cannot be modified', 404);
    }
    return this.repo.update(id, data);
  }

  async remove(userId: string, id: string) {
    const existing = await this.repo.findByIdForUser(id, userId);
    if (!existing) {
      throw new AppError('Category not found or cannot be deleted', 404);
    }
    await this.repo.delete(id);
  }
}

export const categoriesService = new CategoriesService();

import { z } from 'zod';

export const createHabitSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Habit name is required').max(140).trim(),
    description: z.string().max(1000).optional().nullable(),
    categoryId: z.string().uuid().optional().nullable(),
    type: z.enum(['BOOLEAN', 'NUMERIC', 'DURATION']).default('BOOLEAN'),
    icon: z.string().max(50).optional().default('check'),
    color: z.string().max(20).optional().default('#818CF8'),
    frequency: z.enum(['DAILY', 'WEEKLY', 'CUSTOM']).default('DAILY'),
    targetValue: z.coerce.number().positive().optional().default(1),
    unit: z.string().max(40).optional().default('times'),
    startDate: z.string().optional(),
    endDate: z.string().optional().nullable(),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1).optional().default([0, 1, 2, 3, 4, 5, 6]),
    timesPerDay: z.coerce.number().int().min(1).max(20).optional().default(1),
    timeOfDay: z.string().max(10).optional().nullable(),
    reminderTime: z.string().regex(/^\d{2}:\d{2}$/).optional().nullable(),
  }),
});

export const updateHabitSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    name: z.string().min(1).max(140).trim().optional(),
    description: z.string().max(1000).optional().nullable(),
    categoryId: z.string().uuid().optional().nullable(),
    type: z.enum(['BOOLEAN', 'NUMERIC', 'DURATION']).optional(),
    icon: z.string().max(50).optional(),
    color: z.string().max(20).optional(),
    frequency: z.enum(['DAILY', 'WEEKLY', 'CUSTOM']).optional(),
    targetValue: z.coerce.number().positive().optional(),
    unit: z.string().max(40).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional().nullable(),
    status: z.enum(['ACTIVE', 'ARCHIVED', 'PAUSED']).optional(),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1).optional(),
    timesPerDay: z.coerce.number().int().min(1).max(20).optional(),
    timeOfDay: z.string().max(10).optional().nullable(),
  }),
});

export const listHabitsQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    status: z.enum(['ACTIVE', 'ARCHIVED', 'PAUSED', 'ALL']).optional().default('ACTIVE'),
    categoryId: z.string().uuid().optional(),
    type: z.enum(['BOOLEAN', 'NUMERIC', 'DURATION']).optional(),
    frequency: z.enum(['DAILY', 'WEEKLY', 'CUSTOM']).optional(),
    sortBy: z.enum(['createdAt', 'name', 'targetValue']).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  }),
});

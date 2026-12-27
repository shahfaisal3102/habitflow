import { z } from 'zod';

export const createGoalSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(140).trim(),
    description: z.string().max(1000).optional().nullable(),
    targetDays: z.coerce.number().int().min(1).max(365).default(30),
    startDate: z.string().optional(),
    endDate: z.string().optional().nullable(),
    habitIds: z.array(z.string().uuid()).optional().default([]),
  }),
});

export const updateGoalSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    title: z.string().min(1).max(140).trim().optional(),
    description: z.string().max(1000).optional().nullable(),
    targetDays: z.coerce.number().int().min(1).max(365).optional(),
    status: z.enum(['ACTIVE', 'COMPLETED', 'PAUSED', 'CANCELLED']).optional(),
    habitIds: z.array(z.string().uuid()).optional(),
  }),
});

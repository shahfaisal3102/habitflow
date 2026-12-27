import { z } from 'zod';

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1).max(80).trim(),
    color: z.string().max(20).optional().default('#818CF8'),
    icon: z.string().max(50).optional().default('sparkles'),
  }),
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1).max(80).trim().optional(),
    color: z.string().max(20).optional(),
    icon: z.string().max(50).optional(),
  }),
});

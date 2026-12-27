import { z } from 'zod';

export const createCheckinSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    scheduledDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'scheduledDate must be YYYY-MM-DD')
      .optional(),
    completed: z.boolean().optional(),
    value: z.coerce.number().min(0).optional(),
    notes: z.string().max(1000).optional().nullable(),
    mood: z.coerce.number().int().min(1).max(5).optional().nullable(),
    energy: z.coerce.number().int().min(1).max(5).optional().nullable(),
  }),
});

export const updateCheckinSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    completed: z.boolean().optional(),
    value: z.coerce.number().min(0).optional(),
    notes: z.string().max(1000).optional().nullable(),
    mood: z.coerce.number().int().min(1).max(5).optional().nullable(),
    energy: z.coerce.number().int().min(1).max(5).optional().nullable(),
  }),
});

import { z } from 'zod';

export const createReminderSchema = z.object({
  body: z.object({
    habitId: z.string().uuid(),
    title: z.string().min(1).max(140).trim(),
    message: z.string().max(500).optional().nullable(),
    reminderTime: z.string().regex(/^\d{2}:\d{2}$/, 'reminderTime must be HH:mm'),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1).default([0, 1, 2, 3, 4, 5, 6]),
    timezone: z.string().max(64).optional().default('UTC'),
    isEnabled: z.boolean().optional().default(true),
  }),
});

export const updateReminderSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    title: z.string().min(1).max(140).trim().optional(),
    message: z.string().max(500).optional().nullable(),
    reminderTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1).optional(),
    timezone: z.string().max(64).optional(),
    isEnabled: z.boolean().optional(),
  }),
});

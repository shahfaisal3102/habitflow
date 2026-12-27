import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(120).trim().optional(),
    avatarUrl: z.string().url().max(500).nullable().optional(),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(100)
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
  }),
});

export const updateSettingsSchema = z.object({
  body: z.object({
    theme: z.enum(['DARK', 'LIGHT', 'SYSTEM']).optional(),
    timezone: z.string().min(1).max(64).optional(),
    emailNotifications: z.boolean().optional(),
    inAppNotifications: z.boolean().optional(),
    weeklySummaryEnabled: z.boolean().optional(),
    weekStartsOn: z.number().int().min(0).max(6).optional(),
  }),
});

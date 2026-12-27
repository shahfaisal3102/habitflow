import { apiClient, ApiResponse } from './api';
import {
  Achievement,
  DashboardSummary,
  Goal,
  Habit,
  HabitCategory,
  HabitEntry,
  NotificationItem,
  Reminder,
  User,
  UserSettings,
} from '@/types';

export const authApi = {
  register: (payload: { email: string; password: string; fullName: string; timezone?: string }) =>
    apiClient.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>(
      '/auth/register',
      payload
    ),
  login: (payload: { email: string; password: string }) =>
    apiClient.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>(
      '/auth/login',
      payload
    ),
  logout: (refreshToken?: string | null) =>
    apiClient.post<ApiResponse<null>>('/auth/logout', { refreshToken }),
  forgotPassword: (email: string) =>
    apiClient.post<ApiResponse<{ message: string; resetToken?: string }>>(
      '/auth/forgot-password',
      { email }
    ),
  resetPassword: (payload: { token: string; password: string }) =>
    apiClient.post<ApiResponse<null>>('/auth/reset-password', payload),
};

export const usersApi = {
  getMe: () => apiClient.get<ApiResponse<User>>('/users/me'),
  updateMe: (payload: { fullName?: string; avatarUrl?: string | null }) =>
    apiClient.patch<ApiResponse<User>>('/users/me', payload),
  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiClient.patch<ApiResponse<null>>('/users/me/password', payload),
  getSettings: () => apiClient.get<ApiResponse<UserSettings>>('/users/me/settings'),
  updateSettings: (payload: Partial<UserSettings>) =>
    apiClient.patch<ApiResponse<UserSettings>>('/users/me/settings', payload),
  deleteAccount: () => apiClient.delete<ApiResponse<null>>('/users/me'),
};

export const categoriesApi = {
  list: () => apiClient.get<ApiResponse<HabitCategory[]>>('/categories'),
  create: (payload: { name: string; color?: string; icon?: string }) =>
    apiClient.post<ApiResponse<HabitCategory>>('/categories', payload),
};

export const habitsApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    apiClient.get<ApiResponse<Habit[]>>('/habits', { params }),
  get: (id: string) => apiClient.get<ApiResponse<Habit>>(`/habits/${id}`),
  create: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Habit>>('/habits', payload),
  update: (id: string, payload: Record<string, unknown>) =>
    apiClient.patch<ApiResponse<Habit>>(`/habits/${id}`, payload),
  delete: (id: string) => apiClient.delete<ApiResponse<null>>(`/habits/${id}`),
};

export const checkinsApi = {
  create: (habitId: string, payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<{ entry: HabitEntry }>>(`/habits/${habitId}/check-ins`, payload),
  list: (habitId: string) => apiClient.get<ApiResponse<HabitEntry[]>>(`/habits/${habitId}/check-ins`),
  update: (entryId: string, payload: Record<string, unknown>) =>
    apiClient.patch<ApiResponse<{ entry: HabitEntry }>>(`/check-ins/${entryId}`, payload),
  delete: (entryId: string) => apiClient.delete<ApiResponse<null>>(`/check-ins/${entryId}`),
};

export const dashboardApi = {
  summary: () => apiClient.get<ApiResponse<DashboardSummary>>('/dashboard/summary'),
  today: () => apiClient.get<ApiResponse<Habit[]>>('/dashboard/today'),
  weekly: () =>
    apiClient.get<
      ApiResponse<Array<{ date: string; day: string; scheduled: number; completed: number; rate: number }>>
    >('/dashboard/weekly'),
};

export const calendarApi = {
  month: (year: number, month: number) =>
    apiClient.get<
      ApiResponse<{
        year: number;
        month: number;
        days: Array<{
          date: string;
          scheduledCount: number;
          completedCount: number;
          missedCount: number;
          completionRate: number;
          entries: Array<HabitEntry & { habit: Habit }>;
        }>;
      }>
    >('/calendar/month', { params: { year, month } }),
  year: (year: number) =>
    apiClient.get<
      ApiResponse<{
        year: number;
        totalCompletions: number;
        heatmap: Array<{ date: string; count: number; level: number }>;
      }>
    >('/calendar/year', { params: { year } }),
};

export const analyticsApi = {
  weekly: () =>
    apiClient.get<
      ApiResponse<Array<{ date: string; label: string; completed: number; total: number; rate: number }>>
    >('/analytics/weekly'),
  monthly: () =>
    apiClient.get<
      ApiResponse<Array<{ date: string; label: string; completed: number; total: number; rate: number }>>
    >('/analytics/monthly'),
  yearly: (year?: number) =>
    apiClient.get<ApiResponse<Array<{ month: string; completions: number }>>>('/analytics/yearly', {
      params: { year },
    }),
  habits: () =>
    apiClient.get<
      ApiResponse<{
        habitComparison: Array<{
          id: string;
          name: string;
          color: string;
          category: string;
          totalCompletions: number;
          currentStreak: number;
          longestStreak: number;
          dailyConsistency: number;
          weeklyConsistency: number;
        }>;
        bestPerforming: Array<{ id: string; name: string; dailyConsistency: number; currentStreak: number }>;
        leastConsistent: Array<{ id: string; name: string; dailyConsistency: number; currentStreak: number }>;
        categoryStats: Array<{
          category: string;
          color: string;
          habitCount: number;
          totalCompletions: number;
          avgConsistency: number;
        }>;
      }>
    >('/analytics/habits'),
};

export const goalsApi = {
  list: () => apiClient.get<ApiResponse<Goal[]>>('/goals'),
  create: (payload: Record<string, unknown>) => apiClient.post<ApiResponse<Goal>>('/goals', payload),
  update: (id: string, payload: Record<string, unknown>) =>
    apiClient.patch<ApiResponse<Goal>>(`/goals/${id}`, payload),
  delete: (id: string) => apiClient.delete<ApiResponse<null>>(`/goals/${id}`),
};

export const achievementsApi = {
  list: () =>
    apiClient.get<
      ApiResponse<{
        consistencyScore: number;
        maxStreak: number;
        totalCheckins: number;
        achievements: Achievement[];
      }>
    >('/achievements'),
};

export const remindersApi = {
  list: () => apiClient.get<ApiResponse<Reminder[]>>('/reminders'),
  create: (payload: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Reminder>>('/reminders', payload),
  update: (id: string, payload: Record<string, unknown>) =>
    apiClient.patch<ApiResponse<Reminder>>(`/reminders/${id}`, payload),
  delete: (id: string) => apiClient.delete<ApiResponse<null>>(`/reminders/${id}`),
};

export const notificationsApi = {
  list: () =>
    apiClient.get<ApiResponse<{ items: NotificationItem[]; unreadCount: number }>>('/notifications'),
  markRead: (id: string) => apiClient.patch<ApiResponse<NotificationItem>>(`/notifications/${id}/read`),
  markAllRead: () => apiClient.patch<ApiResponse<null>>('/notifications/read-all'),
};

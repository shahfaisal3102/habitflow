export type HabitType = 'BOOLEAN' | 'NUMERIC' | 'DURATION';
export type HabitFrequency = 'DAILY' | 'WEEKLY' | 'CUSTOM';
export type HabitStatus = 'ACTIVE' | 'ARCHIVED' | 'PAUSED';
export type GoalStatus = 'ACTIVE' | 'COMPLETED' | 'PAUSED' | 'CANCELLED';

export interface UserSettings {
  theme: 'DARK' | 'LIGHT' | 'SYSTEM';
  timezone: string;
  emailNotifications: boolean;
  inAppNotifications: boolean;
  weeklySummaryEnabled: boolean;
  weekStartsOn: number;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: 'USER' | 'ADMIN';
  settings: UserSettings | null;
  createdAt: string;
}

export interface HabitCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
  isDefault: boolean;
}

export interface HabitSchedule {
  id: string;
  daysOfWeek: number[];
  timesPerDay: number;
  timeOfDay: string | null;
}

export interface HabitStreak {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  dailyConsistency: number;
  weeklyConsistency: number;
}

export interface HabitEntry {
  id: string;
  habitId: string;
  scheduledDate: string;
  completed: boolean;
  value: number;
  notes: string | null;
  mood: number | null;
  energy: number | null;
  checkedInAt: string;
}

export interface Habit {
  id: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  category: HabitCategory | null;
  type: HabitType;
  icon: string;
  color: string;
  frequency: HabitFrequency;
  targetValue: number;
  unit: string;
  startDate: string;
  endDate: string | null;
  status: HabitStatus;
  schedules: HabitSchedule[];
  streak: HabitStreak | null;
  todayEntry?: HabitEntry | null;
  scheduledDate?: string;
  entries?: HabitEntry[];
}

export interface DashboardSummary {
  stats: {
    totalHabits: number;
    completedToday: number;
    pendingToday: number;
    currentStreak: number;
    longestStreak: number;
    weeklyCompletionRate: number;
  };
  recentActivity: Array<
    HabitEntry & { habit: { name: string; color: string; icon: string; unit: string } }
  >;
  upcomingReminders: Array<{
    id: string;
    title: string;
    reminderTime: string;
    habit: { name: string; color: string };
  }>;
  achievementProgress: Array<{
    id: string;
    progress: number;
    unlockedAt: string | null;
    achievement: Achievement;
  }>;
  motivationalMessage: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string | null;
  targetDays: number;
  startDate: string;
  endDate: string | null;
  status: GoalStatus;
  progressPercent: number;
  currentDays: number;
  habits: Array<{ habit: Habit }>;
}

export interface Achievement {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  badgeColor: string;
  targetValue: number;
  category: string;
  progress?: number;
  unlocked?: boolean;
  unlockedAt?: string | null;
}

export interface Reminder {
  id: string;
  habitId: string;
  title: string;
  message: string | null;
  reminderTime: string;
  daysOfWeek: number[];
  timezone: string;
  isEnabled: boolean;
  habit?: { id: string; name: string; color: string };
}

export interface NotificationItem {
  id: string;
  type: 'REMINDER' | 'ACHIEVEMENT' | 'STREAK' | 'SYSTEM';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

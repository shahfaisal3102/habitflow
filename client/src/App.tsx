import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/features/auth/AuthPages';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { GoalsAchievementsPage } from '@/features/goals/GoalsAchievementsPage';
import { HabitDetailPage } from '@/features/habits/HabitDetailPage';
import { HabitsPage } from '@/features/habits/HabitsPage';
import { RemindersPage } from '@/features/notifications/RemindersPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { AppLayout } from '@/layouts/AppLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { useThemeStore } from '@/store/useThemeStore';
import { habitFlowTheme } from '@/theme/theme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AuthenticatedShell() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

export function App() {
  const colorScheme = useThemeStore((state) => state.colorScheme);

  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider
        theme={habitFlowTheme}
        forceColorScheme={colorScheme === 'auto' ? undefined : colorScheme}
        defaultColorScheme="dark"
      >
        <Notifications position="top-right" />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AuthenticatedShell />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/habits" element={<HabitsPage />} />
                <Route path="/habits/:id" element={<HabitDetailPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/goals" element={<GoalsAchievementsPage />} />
                <Route path="/reminders" element={<RemindersPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </MantineProvider>
    </QueryClientProvider>
  );
}

export default App;

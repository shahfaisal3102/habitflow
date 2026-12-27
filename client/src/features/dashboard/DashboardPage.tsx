import { Badge, Button, Container, Grid, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconAward,
  IconBell,
  IconCheck,
  IconChecklist,
  IconClock,
  IconFlame,
  IconPlus,
  IconSparkles,
  IconTrendingUp,
  IconTrophy,
} from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { HabitCard } from '@/components/cards/HabitCard';
import { StatCard } from '@/components/cards/StatCard';
import { AnalyticsChart } from '@/components/charts/AnalyticsChart';
import { EmptyState } from '@/components/common/EmptyState';
import { GlassCard } from '@/components/common/GlassCard';
import { LoadingState } from '@/components/common/LoadingState';
import { ProgressRing } from '@/components/common/ProgressRing';
import { checkinsApi, dashboardApi } from '@/services/endpoints';
import { Habit } from '@/types';

export function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => (await dashboardApi.summary()).data.data,
  });

  const { data: todayHabits, isLoading: loadingToday } = useQuery({
    queryKey: ['dashboard', 'today'],
    queryFn: async () => (await dashboardApi.today()).data.data,
  });

  const { data: weeklyData } = useQuery({
    queryKey: ['dashboard', 'weekly'],
    queryFn: async () => (await dashboardApi.weekly()).data.data,
  });

  const invalidateDashboard = () => {
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['habits'] });
    queryClient.invalidateQueries({ queryKey: ['analytics'] });
  };

  const checkInMutation = useMutation({
    mutationFn: async ({ habit, value }: { habit: Habit; value?: number }) => {
      if (habit.todayEntry) {
        return checkinsApi.update(habit.todayEntry.id, {
          value: value ?? habit.targetValue,
          completed: (value ?? habit.targetValue) >= habit.targetValue,
        });
      }
      return checkinsApi.create(habit.id, {
        scheduledDate: habit.scheduledDate,
        value: value ?? habit.targetValue,
        completed: (value ?? habit.targetValue) >= habit.targetValue,
      });
    },
    onSuccess: () => {
      invalidateDashboard();
      notifications.show({ title: 'Progress saved', message: 'Habit check-in updated!', color: 'teal' });
    },
  });

  const undoMutation = useMutation({
    mutationFn: async (habit: Habit) => {
      if (!habit.todayEntry) return;
      return checkinsApi.delete(habit.todayEntry.id);
    },
    onSuccess: () => {
      invalidateDashboard();
      notifications.show({ title: 'Check-in undone', message: 'Habit reverted for today.', color: 'gray' });
    },
  });

  const stats = summary?.stats;
  const totalToday = (stats?.completedToday ?? 0) + (stats?.pendingToday ?? 0);
  const todayRate = totalToday > 0 ? Math.round(((stats?.completedToday ?? 0) / totalToday) * 100) : 0;

  return (
    <Container size="xl" py="xs">
      <Stack gap="lg">
        <GlassCard p="md">
          <Group justify="space-between" align="center" wrap="wrap" gap="sm">
            <div>
              <Group gap="xs">
                <IconSparkles size={18} color="#818CF8" />
                <Text size="xs" fw={700} tt="uppercase" c="indigoViolet.4">
                  Daily Motivation
                </Text>
              </Group>
              <Title order={4} mt={2}>
                {summary?.motivationalMessage || 'Small daily improvements lead to stunning results.'}
              </Title>
            </div>
            <Button leftSection={<IconPlus size={16} />} onClick={() => navigate('/habits')}>
              Manage Habits
            </Button>
          </Group>
        </GlassCard>

        {loadingSummary ? (
          <LoadingState rows={2} height={90} />
        ) : (
          <SimpleGrid cols={{ base: 1, xs: 2, md: 3, lg: 6 }} spacing="md">
            <StatCard label="Total Habits" value={stats?.totalHabits ?? 0} icon={<IconChecklist size={20} />} color="indigoViolet" />
            <StatCard label="Completed Today" value={stats?.completedToday ?? 0} icon={<IconCheck size={20} />} color="teal" delay={0.04} />
            <StatCard label="Pending Today" value={stats?.pendingToday ?? 0} icon={<IconClock size={20} />} color="yellow" delay={0.08} />
            <StatCard label="Current Streak" value={`${stats?.currentStreak ?? 0}d`} icon={<IconFlame size={20} />} color="orange" delay={0.12} />
            <StatCard label="Longest Streak" value={`${stats?.longestStreak ?? 0}d`} icon={<IconTrophy size={20} />} color="violet" delay={0.16} />
            <StatCard label="Weekly Rate" value={`${stats?.weeklyCompletionRate ?? 0}%`} icon={<IconTrendingUp size={20} />} color="cyanAccent" delay={0.2} />
          </SimpleGrid>
        )}

        <Grid gutter="md">
          <Grid.Col span={{ base: 12, lg: 7 }}>
            <GlassCard>
              <Group justify="space-between" mb="md">
                <div>
                  <Title order={4}>Today&apos;s Habits</Title>
                  <Text size="xs" c="dimmed">
                    Complete your scheduled habits for today
                  </Text>
                </div>
                <Badge variant="light" color="cyanAccent">
                  {stats?.completedToday ?? 0} / {totalToday} done
                </Badge>
              </Group>

              {loadingToday ? (
                <LoadingState rows={3} />
              ) : !todayHabits || todayHabits.length === 0 ? (
                <EmptyState
                  title="No habits scheduled today"
                  description="Create your first habit to start tracking daily progress and streaks."
                  action={<Button onClick={() => navigate('/habits')}>Create Habit</Button>}
                />
              ) : (
                <Stack gap="sm">
                  {todayHabits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      onCheckIn={(h, val) => checkInMutation.mutate({ habit: h, value: val })}
                      onUndoCheckIn={(h) => undoMutation.mutate(h)}
                      onView={(h) => navigate(`/habits/${h.id}`)}
                      loading={checkInMutation.isPending || undoMutation.isPending}
                    />
                  ))}
                </Stack>
              )}
            </GlassCard>
          </Grid.Col>

          <Grid.Col span={{ base: 12, lg: 5 }}>
            <Stack gap="md">
              <GlassCard>
                <Group justify="space-between" align="center">
                  <div>
                    <Title order={4}>Today&apos;s Overview</Title>
                    <Text size="xs" c="dimmed" mt={4}>
                      Daily completion ring & weekly rate
                    </Text>
                  </div>
                  <ProgressRing value={todayRate} label="Today" sublabel={`${stats?.completedToday ?? 0} done`} />
                </Group>
              </GlassCard>

              <GlassCard>
                <Title order={4} mb="xs">
                  Weekly Progress
                </Title>
                <AnalyticsChart
                  data={weeklyData ?? []}
                  xKey="day"
                  yKey="rate"
                  type="area"
                  color="#06B6D4"
                  height={200}
                  unit="%"
                />
              </GlassCard>
            </Stack>
          </Grid.Col>
        </Grid>

        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
          <GlassCard>
            <Group gap="xs" mb="sm">
              <IconClock size={18} color="#818CF8" />
              <Title order={5}>Recent Activity</Title>
            </Group>
            {summary?.recentActivity?.length ? (
              <Stack gap="xs">
                {summary.recentActivity.slice(0, 5).map((act) => (
                  <Group key={act.id} justify="space-between" wrap="nowrap">
                    <Text size="xs" fw={600} truncate>
                      {act.habit.name}
                    </Text>
                    <Badge size="xs" variant="light" color={act.completed ? 'teal' : 'gray'}>
                      {act.value} {act.habit.unit}
                    </Badge>
                  </Group>
                ))}
              </Stack>
            ) : (
              <Text size="xs" c="dimmed">
                No check-ins recorded yet.
              </Text>
            )}
          </GlassCard>

          <GlassCard>
            <Group gap="xs" mb="sm">
              <IconBell size={18} color="#06B6D4" />
              <Title order={5}>Upcoming Reminders</Title>
            </Group>
            {summary?.upcomingReminders?.length ? (
              <Stack gap="xs">
                {summary.upcomingReminders.map((rem) => (
                  <Group key={rem.id} justify="space-between" wrap="nowrap">
                    <Text size="xs" fw={600} truncate>
                      {rem.habit.name}
                    </Text>
                    <Badge size="xs" variant="light" color="cyanAccent">
                      {rem.reminderTime}
                    </Badge>
                  </Group>
                ))}
              </Stack>
            ) : (
              <Text size="xs" c="dimmed">
                No active reminders scheduled.
              </Text>
            )}
          </GlassCard>

          <GlassCard>
            <Group gap="xs" mb="sm">
              <IconAward size={18} color="#F59E0B" />
              <Title order={5}>Achievements</Title>
            </Group>
            <Text size="xs" c="dimmed" mb="xs">
              Keep checking in daily to unlock 7-day & 30-day milestone badges.
            </Text>
            <Button variant="light" size="xs" fullWidth onClick={() => navigate('/goals')}>
              View Goals & Badges
            </Button>
          </GlassCard>
        </SimpleGrid>
      </Stack>
    </Container>
  );
}

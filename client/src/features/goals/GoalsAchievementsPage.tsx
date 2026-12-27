import { useState } from 'react';
import {
  Badge,
  Button,
  Container,
  Group,
  Modal,
  MultiSelect,
  NumberInput,
  Progress,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconTarget, IconTrash, IconTrophy } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GlassCard } from '@/components/common/GlassCard';
import { LoadingState } from '@/components/common/LoadingState';
import { achievementsApi, goalsApi, habitsApi } from '@/services/endpoints';

export function GoalsAchievementsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetDays, setTargetDays] = useState<number>(30);
  const [habitIds, setHabitIds] = useState<string[]>([]);

  const { data: goals = [], isLoading: loadingGoals } = useQuery({
    queryKey: ['goals'],
    queryFn: async () => (await goalsApi.list()).data.data,
  });

  const { data: achData, isLoading: loadingAch } = useQuery({
    queryKey: ['achievements'],
    queryFn: async () => (await achievementsApi.list()).data.data,
  });

  const { data: habits = [] } = useQuery({
    queryKey: ['habits', 'all'],
    queryFn: async () => (await habitsApi.list({ status: 'ACTIVE' })).data.data,
  });

  const createGoalMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => goalsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setModalOpen(false);
      setTitle('');
      setHabitIds([]);
      notifications.show({ title: 'Goal created', message: 'Challenge started!', color: 'teal' });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: (id: string) => goalsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  return (
    <Container size="xl" py="xs">
      <Stack gap="lg">
        <Group justify="space-between" wrap="wrap" gap="sm">
          <Title order={2}>Goals & Achievements</Title>
          <Group gap="xs">
            <Button
              variant="light"
              color="cyanAccent"
              onClick={() => {
                setTitle('7-Day Consistency Sprint');
                setTargetDays(7);
                setModalOpen(true);
              }}
            >
              + 7-Day Challenge
            </Button>
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={() => {
                setTitle('');
                setTargetDays(30);
                setModalOpen(true);
              }}
            >
              New Goal
            </Button>
          </Group>
        </Group>

        <GlassCard>
          <Group justify="space-between" wrap="wrap">
            <div>
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Overall Consistency Score
              </Text>
              <Title order={2}>{achData?.consistencyScore ?? 0}%</Title>
            </div>
            <Group gap="md">
              <Badge size="lg" variant="light" color="orange">
                Max Streak: {achData?.maxStreak ?? 0} days
              </Badge>
              <Badge size="lg" variant="light" color="teal">
                Total Check-ins: {achData?.totalCheckins ?? 0}
              </Badge>
            </Group>
          </Group>
        </GlassCard>

        <Title order={4}>Personal Goals & Challenges</Title>
        {loadingGoals ? (
          <LoadingState rows={2} />
        ) : goals.length === 0 ? (
          <GlassCard>
            <Text size="sm" c="dimmed">
              No active goals yet. Start a 7-day or 30-day challenge to stay accountable!
            </Text>
          </GlassCard>
        ) : (
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {goals.map((goal) => (
              <GlassCard key={goal.id} hoverable>
                <Group justify="space-between" mb="xs">
                  <Group gap="xs">
                    <IconTarget size={18} color="#818CF8" />
                    <Text fw={700}>{goal.title}</Text>
                  </Group>
                  <Button
                    variant="subtle"
                    color="red"
                    size="xs"
                    onClick={() => deleteGoalMutation.mutate(goal.id)}
                  >
                    <IconTrash size={14} />
                  </Button>
                </Group>
                <Text size="xs" c="dimmed" mb="sm">
                  Progress: {goal.currentDays} / {goal.targetDays} days ({goal.progressPercent}%)
                </Text>
                <Progress value={goal.progressPercent} color="indigoViolet" size="md" radius="xl" />
              </GlassCard>
            ))}
          </SimpleGrid>
        )}

        <Title order={4}>Achievement Badges</Title>
        {loadingAch ? (
          <LoadingState rows={2} />
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
            {achData?.achievements.map((ach) => (
              <GlassCard key={ach.id} hoverable>
                <Group justify="space-between" mb="xs">
                  <IconTrophy size={22} color={ach.unlocked ? ach.badgeColor : '#64748b'} />
                  <Badge color={ach.unlocked ? 'teal' : 'gray'} variant="light">
                    {ach.unlocked ? 'Unlocked' : 'Locked'}
                  </Badge>
                </Group>
                <Text fw={700} size="sm">
                  {ach.name}
                </Text>
                <Text size="xs" c="dimmed" mb="sm">
                  {ach.description}
                </Text>
                <Progress
                  value={Math.min(100, Math.round(((ach.progress ?? 0) / ach.targetValue) * 100))}
                  color={ach.unlocked ? 'teal' : 'indigoViolet'}
                  size="sm"
                />
              </GlassCard>
            ))}
          </SimpleGrid>
        )}

        <Modal opened={modalOpen} onClose={() => setModalOpen(false)} title="Create Goal" centered radius="lg">
          <Stack gap="md">
            <TextInput
              label="Goal Title"
              placeholder="e.g., 30-Day Morning Routine"
              value={title}
              onChange={(e) => setTitle(e.currentTarget.value)}
            />
            <NumberInput
              label="Target Days"
              min={1}
              max={365}
              value={targetDays}
              onChange={(v) => setTargetDays(typeof v === 'number' ? v : 30)}
            />
            <MultiSelect
              label="Link Habits"
              placeholder="Select habits for this goal"
              data={habits.map((h) => ({ value: h.id, label: h.name }))}
              value={habitIds}
              onChange={setHabitIds}
            />
            <Button
              loading={createGoalMutation.isPending}
              onClick={() => createGoalMutation.mutate({ title, targetDays, habitIds })}
              disabled={!title.trim()}
            >
              Create Goal
            </Button>
          </Stack>
        </Modal>
      </Stack>
    </Container>
  );
}

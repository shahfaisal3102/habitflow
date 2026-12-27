import { useState } from 'react';
import {
  ActionIcon,
  Badge,
  Button,
  Container,
  Group,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconBell, IconPlus, IconTrash } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { GlassCard } from '@/components/common/GlassCard';
import { LoadingState } from '@/components/common/LoadingState';
import { habitsApi, remindersApi } from '@/services/endpoints';

export function RemindersPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [habitId, setHabitId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [reminderTime, setReminderTime] = useState('08:00');

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ['reminders'],
    queryFn: async () => (await remindersApi.list()).data.data,
  });

  const { data: habits = [] } = useQuery({
    queryKey: ['habits', 'active'],
    queryFn: async () => (await habitsApi.list({ status: 'ACTIVE' })).data.data,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      remindersApi.create({
        habitId,
        title: title || 'Habit Reminder',
        reminderTime,
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      setModalOpen(false);
      setTitle('');
      notifications.show({ title: 'Reminder created', message: 'Background schedule active.', color: 'teal' });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isEnabled }: { id: string; isEnabled: boolean }) =>
      remindersApi.update(id, { isEnabled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => remindersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] }),
  });

  return (
    <Container size="lg" py="xs">
      <Stack gap="lg">
        <Group justify="space-between" wrap="wrap">
          <div>
            <Title order={2}>Reminders</Title>
            <Text size="xs" c="dimmed">
              Scheduled reminders run automatically on the backend even when your browser is closed.
            </Text>
          </div>
          <Button leftSection={<IconPlus size={16} />} onClick={() => setModalOpen(true)}>
            New Reminder
          </Button>
        </Group>

        {isLoading ? (
          <LoadingState rows={3} />
        ) : reminders.length === 0 ? (
          <GlassCard>
            <Text size="sm" c="dimmed">
              No reminders configured yet.
            </Text>
          </GlassCard>
        ) : (
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {reminders.map((r) => (
              <GlassCard key={r.id} hoverable>
                <Group justify="space-between" wrap="nowrap">
                  <Group gap="sm">
                    <IconBell size={20} color="#06B6D4" />
                    <div>
                      <Text fw={700} size="sm">
                        {r.title}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {r.habit?.name} • {r.reminderTime} ({r.timezone})
                      </Text>
                    </div>
                  </Group>
                  <Group gap="xs">
                    <Badge variant="light" color={r.isEnabled ? 'teal' : 'gray'}>
                      {r.isEnabled ? 'Active' : 'Paused'}
                    </Badge>
                    <Switch
                      checked={r.isEnabled}
                      onChange={(e) =>
                        toggleMutation.mutate({ id: r.id, isEnabled: e.currentTarget.checked })
                      }
                    />
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      onClick={() => deleteMutation.mutate(r.id)}
                      aria-label="Delete reminder"
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                </Group>
              </GlassCard>
            ))}
          </SimpleGrid>
        )}

        <Modal opened={modalOpen} onClose={() => setModalOpen(false)} title="Create Reminder" centered radius="lg">
          <Stack gap="md">
            <Select
              label="Habit"
              placeholder="Select habit"
              data={habits.map((h) => ({ value: h.id, label: h.name }))}
              value={habitId}
              onChange={setHabitId}
            />
            <TextInput
              label="Reminder Title"
              placeholder="e.g., Evening Reading"
              value={title}
              onChange={(e) => setTitle(e.currentTarget.value)}
            />
            <TextInput
              label="Time"
              type="time"
              value={reminderTime}
              onChange={(e) => setReminderTime(e.currentTarget.value)}
            />
            <Button
              loading={createMutation.isPending}
              disabled={!habitId}
              onClick={() => createMutation.mutate()}
            >
              Save Reminder
            </Button>
          </Stack>
        </Modal>
      </Stack>
    </Container>
  );
}

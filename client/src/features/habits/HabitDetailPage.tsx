import { useState } from 'react';
import {
  Badge,
  Button,
  Container,
  Group,
  NumberInput,
  Rating,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft, IconCheck, IconFlame } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { GlassCard } from '@/components/common/GlassCard';
import { LoadingState } from '@/components/common/LoadingState';
import { checkinsApi, habitsApi } from '@/services/endpoints';

export function HabitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [value, setValue] = useState<number>(1);
  const [notes, setNotes] = useState('');
  const [mood, setMood] = useState<number>(4);
  const [energy, setEnergy] = useState<number>(4);

  const { data: habit, isLoading } = useQuery({
    queryKey: ['habits', id],
    queryFn: async () => (await habitsApi.get(id!)).data.data,
    enabled: Boolean(id),
  });

  const checkInMutation = useMutation({
    mutationFn: () =>
      checkinsApi.create(id!, {
        value: habit?.type === 'BOOLEAN' ? 1 : value,
        notes: notes || null,
        mood,
        energy,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setNotes('');
      notifications.show({ title: 'Checked in!', message: 'Streak updated.', color: 'teal' });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not record check-in';
      notifications.show({ title: 'Check-in error', message: msg, color: 'red' });
    },
  });

  if (isLoading || !habit) {
    return (
      <Container size="lg" py="md">
        <LoadingState rows={4} />
      </Container>
    );
  }

  return (
    <Container size="lg" py="xs">
      <Stack gap="lg">
        <Group>
          <Button variant="subtle" leftSection={<IconArrowLeft size={16} />} onClick={() => navigate('/habits')}>
            Back to Habits
          </Button>
        </Group>

        <GlassCard>
          <Group justify="space-between" wrap="wrap" gap="md">
            <div>
              <Group gap="xs">
                <Title order={2}>{habit.name}</Title>
                <Badge color="indigoViolet" variant="light">
                  {habit.type}
                </Badge>
              </Group>
              <Text size="sm" c="dimmed" mt={4}>
                {habit.description || 'No description provided.'}
              </Text>
            </div>
            <Group gap="sm">
              <Badge size="lg" color="orange" variant="light" leftSection={<IconFlame size={15} />}>
                Current: {habit.streak?.currentStreak ?? 0}d
              </Badge>
              <Badge size="lg" color="cyanAccent" variant="light">
                Best: {habit.streak?.longestStreak ?? 0}d
              </Badge>
            </Group>
          </Group>
        </GlassCard>

        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          <GlassCard>
            <Title order={4} mb="md">
              Log Check-in (Today)
            </Title>
            <Stack gap="sm">
              {habit.type !== 'BOOLEAN' && (
                <NumberInput
                  label={`Progress (${habit.unit})`}
                  value={value}
                  onChange={(v) => setValue(typeof v === 'number' ? v : 0)}
                  min={0}
                />
              )}
              <Group grow>
                <div>
                  <Text size="xs" fw={500} mb={4}>
                    Mood (1–5)
                  </Text>
                  <Rating value={mood} onChange={setMood} />
                </div>
                <div>
                  <Text size="xs" fw={500} mb={4}>
                    Energy (1–5)
                  </Text>
                  <Rating value={energy} onChange={setEnergy} />
                </div>
              </Group>
              <Textarea
                label="Notes"
                placeholder="How did it go today?"
                value={notes}
                onChange={(e) => setNotes(e.currentTarget.value)}
              />
              <Button
                leftSection={<IconCheck size={16} />}
                loading={checkInMutation.isPending}
                onClick={() => checkInMutation.mutate()}
              >
                Complete Check-in
              </Button>
            </Stack>
          </GlassCard>

          <GlassCard>
            <Title order={4} mb="md">
              Check-in History
            </Title>
            {!habit.entries || habit.entries.length === 0 ? (
              <Text size="sm" c="dimmed">
                No check-ins recorded yet.
              </Text>
            ) : (
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Date</Table.Th>
                    <Table.Th>Value</Table.Th>
                    <Table.Th>Mood</Table.Th>
                    <Table.Th>Notes</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {habit.entries.map((entry) => (
                    <Table.Tr key={entry.id}>
                      <Table.Td>{entry.scheduledDate.slice(0, 10)}</Table.Td>
                      <Table.Td>
                        {entry.value} {habit.unit}
                      </Table.Td>
                      <Table.Td>{entry.mood ?? '-'}</Table.Td>
                      <Table.Td>{entry.notes || '-'}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </GlassCard>
        </SimpleGrid>
      </Stack>
    </Container>
  );
}

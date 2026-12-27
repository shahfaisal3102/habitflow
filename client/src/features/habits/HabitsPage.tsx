import { useState } from 'react';
import { Button, Container, Group, Select, SimpleGrid, Stack, TextInput, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { HabitCard } from '@/components/cards/HabitCard';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { EmptyState } from '@/components/common/EmptyState';
import { GlassCard } from '@/components/common/GlassCard';
import { LoadingState } from '@/components/common/LoadingState';
import { HabitFormModal } from '@/components/forms/HabitFormModal';
import { categoriesApi, habitsApi } from '@/services/endpoints';
import { Habit } from '@/types';

export function HabitsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('ACTIVE');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deletingHabit, setDeletingHabit] = useState<Habit | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await categoriesApi.list()).data.data,
  });

  const { data: habits = [], isLoading } = useQuery({
    queryKey: ['habits', { search, status, categoryId, sortBy }],
    queryFn: async () =>
      (
        await habitsApi.list({
          search: search || undefined,
          status,
          categoryId: categoryId || undefined,
          sortBy,
        })
      ).data.data,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['habits'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const saveMutation = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      if (editingHabit) {
        return habitsApi.update(editingHabit.id, values);
      }
      return habitsApi.create(values);
    },
    onSuccess: () => {
      invalidate();
      setModalOpen(false);
      setEditingHabit(null);
      notifications.show({
        title: editingHabit ? 'Habit updated' : 'Habit created',
        message: 'Your habit has been saved.',
        color: 'teal',
      });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (habit: Habit) =>
      habitsApi.update(habit.id, { status: habit.status === 'ARCHIVED' ? 'ACTIVE' : 'ARCHIVED' }),
    onSuccess: () => {
      invalidate();
      notifications.show({ title: 'Habit updated', message: 'Status changed.', color: 'cyan' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => habitsApi.delete(id),
    onSuccess: () => {
      invalidate();
      setDeletingHabit(null);
      notifications.show({ title: 'Habit deleted', message: 'Habit removed.', color: 'red' });
    },
  });

  return (
    <Container size="xl" py="xs">
      <Stack gap="lg">
        <Group justify="space-between" wrap="wrap" gap="sm">
          <div>
            <Title order={2}>Habits</Title>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => {
              setEditingHabit(null);
              setModalOpen(true);
            }}
          >
            New Habit
          </Button>
        </Group>

        <GlassCard p="md">
          <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="sm">
            <TextInput
              placeholder="Search habits..."
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
            />
            <Select
              value={status}
              onChange={(v) => v && setStatus(v)}
              data={[
                { value: 'ACTIVE', label: 'Active' },
                { value: 'ARCHIVED', label: 'Archived' },
                { value: 'PAUSED', label: 'Paused' },
                { value: 'ALL', label: 'All Statuses' },
              ]}
            />
            <Select
              placeholder="Filter by category"
              clearable
              value={categoryId}
              onChange={setCategoryId}
              data={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Select
              value={sortBy}
              onChange={(v) => v && setSortBy(v)}
              data={[
                { value: 'createdAt', label: 'Sort: Newest' },
                { value: 'name', label: 'Sort: Name' },
                { value: 'targetValue', label: 'Sort: Target' },
              ]}
            />
          </SimpleGrid>
        </GlassCard>

        {isLoading ? (
          <LoadingState rows={4} />
        ) : habits.length === 0 ? (
          <GlassCard>
            <EmptyState
              title="No habits found"
              description="Adjust your filters or create a new habit to get started."
              action={<Button onClick={() => setModalOpen(true)}>Create Habit</Button>}
            />
          </GlassCard>
        ) : (
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onView={(h) => navigate(`/habits/${h.id}`)}
                onEdit={(h) => {
                  setEditingHabit(h);
                  setModalOpen(true);
                }}
                onArchive={(h) => archiveMutation.mutate(h)}
                onDelete={(h) => setDeletingHabit(h)}
              />
            ))}
          </SimpleGrid>
        )}

        <HabitFormModal
          opened={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingHabit(null);
          }}
          onSubmit={async (values) => {
            await saveMutation.mutateAsync(values);
          }}
          categories={categories}
          initialHabit={editingHabit}
          loading={saveMutation.isPending}
        />

        <ConfirmationModal
          opened={Boolean(deletingHabit)}
          onClose={() => setDeletingHabit(null)}
          onConfirm={() => deletingHabit && deleteMutation.mutate(deletingHabit.id)}
          title="Delete Habit"
          message={`Are you sure you want to delete "${deletingHabit?.name}"?`}
          confirmLabel="Delete"
          loading={deleteMutation.isPending}
        />
      </Stack>
    </Container>
  );
}

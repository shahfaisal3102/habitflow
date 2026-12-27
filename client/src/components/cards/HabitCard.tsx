import { ActionIcon, Badge, Group, NumberInput, Progress, Stack, Text, Tooltip } from '@mantine/core';
import {
  IconArchive,
  IconCheck,
  IconEdit,
  IconEye,
  IconFlame,
  IconRotate2,
  IconTrash,
} from '@tabler/icons-react';
import { GlassCard } from '@/components/common/GlassCard';
import { Habit } from '@/types';

interface HabitCardProps {
  habit: Habit;
  onCheckIn?: (habit: Habit, value?: number) => void;
  onUndoCheckIn?: (habit: Habit) => void;
  onView?: (habit: Habit) => void;
  onEdit?: (habit: Habit) => void;
  onArchive?: (habit: Habit) => void;
  onDelete?: (habit: Habit) => void;
  loading?: boolean;
}

export function HabitCard({
  habit,
  onCheckIn,
  onUndoCheckIn,
  onView,
  onEdit,
  onArchive,
  onDelete,
  loading = false,
}: HabitCardProps) {
  const entry = habit.todayEntry;
  const isCompleted = Boolean(entry?.completed);
  const currentValue = entry?.value ?? 0;
  const pct =
    habit.type === 'BOOLEAN'
      ? isCompleted
        ? 100
        : 0
      : Math.min(100, Math.round((currentValue / Math.max(1, habit.targetValue)) * 100));

  return (
    <GlassCard hoverable p="md">
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
            <div
              style={{
                width: 10,
                height: 36,
                borderRadius: 999,
                backgroundColor: habit.color || '#818CF8',
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <Group gap="xs" wrap="wrap">
                <Text fw={700} size="md" truncate>
                  {habit.name}
                </Text>
                {habit.category && (
                  <Badge size="xs" variant="light" color="indigoViolet">
                    {habit.category.name}
                  </Badge>
                )}
              </Group>
              <Text size="xs" c="dimmed" truncate>
                {habit.type === 'BOOLEAN'
                  ? `${habit.frequency} • Yes/No`
                  : `${habit.frequency} • Target: ${habit.targetValue} ${habit.unit}`}
              </Text>
            </div>
          </Group>

          <Group gap={6} wrap="nowrap">
            <Badge
              variant="light"
              color={habit.streak?.currentStreak ? 'orange' : 'gray'}
              leftSection={<IconFlame size={12} />}
            >
              {habit.streak?.currentStreak ?? 0}d
            </Badge>

            {onCheckIn && (
              <Tooltip label={isCompleted ? 'Undo completion' : 'Mark completed'}>
                <ActionIcon
                  variant={isCompleted ? 'filled' : 'light'}
                  color={isCompleted ? 'teal' : 'indigoViolet'}
                  size="lg"
                  radius="md"
                  loading={loading}
                  onClick={() =>
                    isCompleted && onUndoCheckIn
                      ? onUndoCheckIn(habit)
                      : onCheckIn(habit, habit.targetValue)
                  }
                  aria-label={isCompleted ? `Undo ${habit.name}` : `Complete ${habit.name}`}
                >
                  {isCompleted ? <IconRotate2 size={18} /> : <IconCheck size={18} />}
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        </Group>

        {habit.type !== 'BOOLEAN' && onCheckIn && (
          <Group gap="xs" align="center">
            <Progress value={pct} color={isCompleted ? 'teal' : 'indigoViolet'} size="sm" style={{ flex: 1 }} />
            <NumberInput
              size="xs"
              w={92}
              min={0}
              max={habit.targetValue * 5}
              value={currentValue}
              onChange={(val) => {
                if (typeof val === 'number') {
                  onCheckIn(habit, val);
                }
              }}
              suffix={` ${habit.unit}`}
            />
          </Group>
        )}

        <Group justify="space-between" align="center">
          <Text size="xs" c="dimmed">
            Consistency: {habit.streak?.dailyConsistency ?? 0}% • Best: {habit.streak?.longestStreak ?? 0}d
          </Text>
          <Group gap={4}>
            {onView && (
              <Tooltip label="View details">
                <ActionIcon variant="subtle" size="sm" onClick={() => onView(habit)}>
                  <IconEye size={15} />
                </ActionIcon>
              </Tooltip>
            )}
            {onEdit && (
              <Tooltip label="Edit habit">
                <ActionIcon variant="subtle" size="sm" onClick={() => onEdit(habit)}>
                  <IconEdit size={15} />
                </ActionIcon>
              </Tooltip>
            )}
            {onArchive && (
              <Tooltip label={habit.status === 'ARCHIVED' ? 'Restore' : 'Archive'}>
                <ActionIcon variant="subtle" size="sm" color="yellow" onClick={() => onArchive(habit)}>
                  <IconArchive size={15} />
                </ActionIcon>
              </Tooltip>
            )}
            {onDelete && (
              <Tooltip label="Delete habit">
                <ActionIcon variant="subtle" size="sm" color="red" onClick={() => onDelete(habit)}>
                  <IconTrash size={15} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        </Group>
      </Stack>
    </GlassCard>
  );
}

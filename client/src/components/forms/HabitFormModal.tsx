import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Chip,
  ColorInput,
  Group,
  Modal,
  NumberInput,
  Select,
  Stack,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Habit, HabitCategory } from '@/types';

const habitFormSchema = z.object({
  name: z.string().min(1, 'Habit name is required').max(140),
  description: z.string().max(1000).optional(),
  categoryId: z.string().nullable().optional(),
  type: z.enum(['BOOLEAN', 'NUMERIC', 'DURATION']),
  frequency: z.enum(['DAILY', 'WEEKLY', 'CUSTOM']),
  targetValue: z.number().min(1),
  unit: z.string().min(1).max(40),
  color: z.string().default('#818CF8'),
  daysOfWeek: z.array(z.number()).min(1, 'Select at least one day'),
  reminderTime: z.string().optional(),
});

type HabitFormValues = z.infer<typeof habitFormSchema>;

const DAYS = [
  { value: '0', label: 'Sun' },
  { value: '1', label: 'Mon' },
  { value: '2', label: 'Tue' },
  { value: '3', label: 'Wed' },
  { value: '4', label: 'Thu' },
  { value: '5', label: 'Fri' },
  { value: '6', label: 'Sat' },
];

interface HabitFormModalProps {
  opened: boolean;
  onClose: () => void;
  onSubmit: (values: HabitFormValues) => Promise<void>;
  categories: HabitCategory[];
  initialHabit?: Habit | null;
  loading?: boolean;
}

export function HabitFormModal({
  opened,
  onClose,
  onSubmit,
  categories,
  initialHabit,
  loading = false,
}: HabitFormModalProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<HabitFormValues>({
    resolver: zodResolver(habitFormSchema),
    defaultValues: {
      name: '',
      description: '',
      categoryId: null,
      type: 'BOOLEAN',
      frequency: 'DAILY',
      targetValue: 1,
      unit: 'times',
      color: '#818CF8',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      reminderTime: '',
    },
  });

  useEffect(() => {
    if (initialHabit) {
      reset({
        name: initialHabit.name,
        description: initialHabit.description ?? '',
        categoryId: initialHabit.categoryId,
        type: initialHabit.type,
        frequency: initialHabit.frequency,
        targetValue: initialHabit.targetValue,
        unit: initialHabit.unit,
        color: initialHabit.color,
        daysOfWeek: initialHabit.schedules?.[0]?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6],
        reminderTime: '',
      });
    } else {
      reset({
        name: '',
        description: '',
        categoryId: null,
        type: 'BOOLEAN',
        frequency: 'DAILY',
        targetValue: 1,
        unit: 'times',
        color: '#818CF8',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        reminderTime: '',
      });
    }
  }, [initialHabit, opened, reset]);

  const habitType = watch('type');

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={initialHabit ? 'Edit Habit' : 'Create New Habit'}
      size="lg"
      radius="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Habit Name"
            placeholder="e.g., Drink 3 liters of water"
            {...register('name')}
            error={errors.name?.message}
            required
          />

          <Textarea
            label="Description"
            placeholder="Optional motivation or notes"
            rows={2}
            {...register('description')}
          />

          <Group grow>
            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => (
                <Select
                  label="Category"
                  placeholder="Select category"
                  clearable
                  data={categories.map((c) => ({ value: c.id, label: c.name }))}
                  value={field.value ?? null}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              name="color"
              control={control}
              render={({ field }) => (
                <ColorInput
                  label="Accent Color"
                  value={field.value}
                  onChange={field.onChange}
                  swatches={['#818CF8', '#06B6D4', '#10B981', '#F59E0B', '#EC4899', '#A855F7']}
                />
              )}
            />
          </Group>

          <Group grow>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <Select
                  label="Habit Type"
                  data={[
                    { value: 'BOOLEAN', label: 'Yes / No' },
                    { value: 'NUMERIC', label: 'Numeric Target' },
                    { value: 'DURATION', label: 'Duration Based' },
                  ]}
                  value={field.value}
                  onChange={(val) => val && field.onChange(val)}
                />
              )}
            />
            <Controller
              name="frequency"
              control={control}
              render={({ field }) => (
                <Select
                  label="Frequency"
                  data={[
                    { value: 'DAILY', label: 'Daily' },
                    { value: 'WEEKLY', label: 'Weekly' },
                    { value: 'CUSTOM', label: 'Custom Days' },
                  ]}
                  value={field.value}
                  onChange={(val) => val && field.onChange(val)}
                />
              )}
            />
          </Group>

          {habitType !== 'BOOLEAN' && (
            <Group grow>
              <Controller
                name="targetValue"
                control={control}
                render={({ field }) => (
                  <NumberInput
                    label="Target Value"
                    min={1}
                    value={field.value}
                    onChange={(val) => field.onChange(typeof val === 'number' ? val : 1)}
                  />
                )}
              />
              <TextInput
                label="Unit"
                placeholder="liters, pages, minutes"
                {...register('unit')}
                error={errors.unit?.message}
              />
            </Group>
          )}

          <div>
            <Text size="sm" fw={500} mb={6}>
              Schedule Days
            </Text>
            <Controller
              name="daysOfWeek"
              control={control}
              render={({ field }) => (
                <Chip.Group
                  multiple
                  value={field.value.map(String)}
                  onChange={(vals) => field.onChange(vals.map(Number))}
                >
                  <Group gap="xs">
                    {DAYS.map((d) => (
                      <Chip key={d.value} value={d.value} variant="light" color="indigoViolet" size="xs">
                        {d.label}
                      </Chip>
                    ))}
                  </Group>
                </Chip.Group>
              )}
            />
          </div>

          {!initialHabit && (
            <TextInput
              label="Daily Reminder Time (Optional)"
              type="time"
              {...register('reminderTime')}
              description="Creates an automatic background reminder for this habit"
            />
          )}

          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" color="gray" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              {initialHabit ? 'Save Changes' : 'Create Habit'}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}

import { useState } from 'react';
import { ActionIcon, Badge, Box, Container, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { CalendarHeatmap } from '@/components/charts/CalendarHeatmap';
import { GlassCard } from '@/components/common/GlassCard';
import { LoadingState } from '@/components/common/LoadingState';
import { calendarApi } from '@/services/endpoints';

export function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getUTCFullYear());
  const [month, setMonth] = useState(now.getUTCMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const { data: monthData, isLoading: loadingMonth } = useQuery({
    queryKey: ['calendar', 'month', year, month],
    queryFn: async () => (await calendarApi.month(year, month)).data.data,
  });

  const { data: yearData, isLoading: loadingYear } = useQuery({
    queryKey: ['calendar', 'year', year],
    queryFn: async () => (await calendarApi.year(year)).data.data,
  });

  const prevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const selectedDay = monthData?.days.find((d) => d.date === selectedDate) ?? null;

  return (
    <Container size="xl" py="xs">
      <Stack gap="lg">
        <Title order={2}>Calendar & Activity Heatmap</Title>

        <GlassCard>
          <Group justify="space-between" mb="md">
            <Title order={4}>
              {new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </Title>
            <Group gap="xs">
              <ActionIcon variant="light" onClick={prevMonth} aria-label="Previous month">
                <IconChevronLeft size={16} />
              </ActionIcon>
              <ActionIcon variant="light" onClick={nextMonth} aria-label="Next month">
                <IconChevronRight size={16} />
              </ActionIcon>
            </Group>
          </Group>

          {loadingMonth ? (
            <LoadingState rows={3} />
          ) : (
            <SimpleGrid cols={{ base: 4, sm: 7 }} spacing="xs">
              {monthData?.days.map((day) => {
                const isSelected = day.date === selectedDate;
                return (
                  <Box
                    key={day.date}
                    onClick={() => setSelectedDate(day.date)}
                    p="xs"
                    style={{
                      borderRadius: 10,
                      cursor: 'pointer',
                      border: isSelected
                        ? '1px solid #818CF8'
                        : '1px solid rgba(148, 163, 184, 0.16)',
                      backgroundColor:
                        day.completionRate >= 100
                          ? 'rgba(16, 185, 129, 0.18)'
                          : day.completedCount > 0
                            ? 'rgba(129, 140, 248, 0.16)'
                            : 'transparent',
                    }}
                  >
                    <Group justify="space-between" mb={4}>
                      <Text size="xs" fw={700}>
                        {day.date.slice(8)}
                      </Text>
                      <Badge size="xs" variant="light" color={day.missedCount === 0 && day.scheduledCount > 0 ? 'teal' : 'gray'}>
                        {day.completedCount}/{day.scheduledCount}
                      </Badge>
                    </Group>
                    <Text size="10px" c="dimmed">
                      {day.completionRate}%
                    </Text>
                  </Box>
                );
              })}
            </SimpleGrid>
          )}
        </GlassCard>

        {selectedDay && (
          <GlassCard>
            <Title order={4} mb="xs">
              Activity for {selectedDay.date}
            </Title>
            <Text size="xs" c="dimmed" mb="sm">
              Completed: {selectedDay.completedCount} • Missed: {selectedDay.missedCount}
            </Text>
            {selectedDay.entries.length === 0 ? (
              <Text size="sm" c="dimmed">
                No check-ins recorded on this date.
              </Text>
            ) : (
              <Stack gap="xs">
                {selectedDay.entries.map((e) => (
                  <Group key={e.id} justify="space-between">
                    <Text size="sm" fw={600}>
                      {e.habit.name}
                    </Text>
                    <Badge color={e.completed ? 'teal' : 'yellow'} variant="light">
                      {e.completed ? 'Completed' : 'Partial'} ({e.value} {e.habit.unit})
                    </Badge>
                  </Group>
                ))}
              </Stack>
            )}
          </GlassCard>
        )}

        <GlassCard>
          <Group justify="space-between" mb="md">
            <Title order={4}>{year} Yearly Activity Heatmap</Title>
            <Badge variant="light" color="cyanAccent">
              {yearData?.totalCompletions ?? 0} total check-ins
            </Badge>
          </Group>
          {loadingYear ? (
            <LoadingState rows={2} />
          ) : (
            <CalendarHeatmap cells={yearData?.heatmap ?? []} onSelectDate={setSelectedDate} />
          )}
        </GlassCard>
      </Stack>
    </Container>
  );
}

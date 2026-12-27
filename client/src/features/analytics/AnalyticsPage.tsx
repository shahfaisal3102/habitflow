import { Badge, Container, Group, SimpleGrid, Stack, Table, Tabs, Text, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { AnalyticsChart } from '@/components/charts/AnalyticsChart';
import { GlassCard } from '@/components/common/GlassCard';
import { LoadingState } from '@/components/common/LoadingState';
import { analyticsApi } from '@/services/endpoints';

export function AnalyticsPage() {
  const { data: weekly = [], isLoading: lw } = useQuery({
    queryKey: ['analytics', 'weekly'],
    queryFn: async () => (await analyticsApi.weekly()).data.data,
  });

  const { data: monthly = [], isLoading: lm } = useQuery({
    queryKey: ['analytics', 'monthly'],
    queryFn: async () => (await analyticsApi.monthly()).data.data,
  });

  const { data: yearly = [], isLoading: ly } = useQuery({
    queryKey: ['analytics', 'yearly'],
    queryFn: async () => (await analyticsApi.yearly()).data.data,
  });

  const { data: habitStats, isLoading: lh } = useQuery({
    queryKey: ['analytics', 'habits'],
    queryFn: async () => (await analyticsApi.habits()).data.data,
  });

  return (
    <Container size="xl" py="xs">
      <Stack gap="lg">
        <Title order={2}>Analytics & Reports</Title>

        <GlassCard>
          <Tabs defaultValue="weekly">
            <Tabs.List mb="md">
              <Tabs.Tab value="weekly">Weekly (7 Days)</Tabs.Tab>
              <Tabs.Tab value="monthly">Monthly (30 Days)</Tabs.Tab>
              <Tabs.Tab value="yearly">Yearly Breakdown</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="weekly">
              {lw ? (
                <LoadingState rows={2} height={100} />
              ) : (
                <AnalyticsChart data={weekly} xKey="label" yKey="rate" type="area" color="#818CF8" unit="%" />
              )}
            </Tabs.Panel>

            <Tabs.Panel value="monthly">
              {lm ? (
                <LoadingState rows={2} height={100} />
              ) : (
                <AnalyticsChart data={monthly} xKey="label" yKey="rate" type="area" color="#06B6D4" unit="%" />
              )}
            </Tabs.Panel>

            <Tabs.Panel value="yearly">
              {ly ? (
                <LoadingState rows={2} height={100} />
              ) : (
                <AnalyticsChart data={yearly} xKey="month" yKey="completions" type="bar" color="#818CF8" />
              )}
            </Tabs.Panel>
          </Tabs>
        </GlassCard>

        {lh ? (
          <LoadingState rows={3} />
        ) : (
          <>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              <GlassCard>
                <Title order={4} mb="sm">
                  Best Performing Habits
                </Title>
                <Stack gap="xs">
                  {habitStats?.bestPerforming.map((h) => (
                    <Group key={h.id} justify="space-between">
                      <Text size="sm" fw={600}>
                        {h.name}
                      </Text>
                      <Badge color="teal" variant="light">
                        {h.dailyConsistency}% • {h.currentStreak}d
                      </Badge>
                    </Group>
                  ))}
                </Stack>
              </GlassCard>

              <GlassCard>
                <Title order={4} mb="sm">
                  Category Performance
                </Title>
                <Stack gap="xs">
                  {habitStats?.categoryStats.map((c) => (
                    <Group key={c.category} justify="space-between">
                      <Text size="sm" fw={600}>
                        {c.category} ({c.habitCount})
                      </Text>
                      <Badge color="indigoViolet" variant="light">
                        Avg {c.avgConsistency}% • {c.totalCompletions} done
                      </Badge>
                    </Group>
                  ))}
                </Stack>
              </GlassCard>
            </SimpleGrid>

            <GlassCard>
              <Title order={4} mb="md">
                Habit Comparison & Streak Analysis
              </Title>
              <Table.ScrollContainer minWidth={560}>
                <Table striped highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Habit</Table.Th>
                      <Table.Th>Category</Table.Th>
                      <Table.Th>Completions</Table.Th>
                      <Table.Th>Current Streak</Table.Th>
                      <Table.Th>Longest Streak</Table.Th>
                      <Table.Th>Daily Consistency</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {habitStats?.habitComparison.map((h) => (
                      <Table.Tr key={h.id}>
                        <Table.Td fw={600}>{h.name}</Table.Td>
                        <Table.Td>{h.category}</Table.Td>
                        <Table.Td>{h.totalCompletions}</Table.Td>
                        <Table.Td>{h.currentStreak}d</Table.Td>
                        <Table.Td>{h.longestStreak}d</Table.Td>
                        <Table.Td>{h.dailyConsistency}%</Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            </GlassCard>
          </>
        )}
      </Stack>
    </Container>
  );
}

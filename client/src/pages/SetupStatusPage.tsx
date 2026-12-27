import { Badge, Button, Container, Group, SimpleGrid, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconApi, IconDatabase, IconRefresh, IconServer, IconShieldCheck } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { GlassCard } from '@/components/common/GlassCard';
import { LoadingState } from '@/components/common/LoadingState';
import { apiClient, ApiResponse } from '@/services/api';

interface HealthData {
  status: string;
  service: string;
  uptimeSeconds: number;
  timestamp: string;
}

export function SetupStatusPage() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<HealthData>>('/health');
      return response.data;
    },
    retry: 1,
  });

  return (
    <Container size="lg" py="md">
      <Stack gap="lg">
        <GlassCard>
          <Group justify="space-between" align="flex-start" wrap="wrap" gap="md">
            <Stack gap={4}>
              <Badge variant="light" color="indigoViolet" w="fit-content">
                Phase 1 Infrastructure Ready
              </Badge>
              <Title order={2}>Welcome to HabitFlow</Title>
              <Text c="dimmed" size="sm" maw={620}>
                Core frontend, backend Express API, Swagger documentation, and Docker infrastructure
                are initialized. Next phases will add the PostgreSQL schema, authentication, habits,
                check-ins, streak engine, and analytics.
              </Text>
            </Stack>
            <Button
              leftSection={<IconRefresh size={16} />}
              variant="light"
              color="cyanAccent"
              loading={isFetching}
              onClick={() => refetch()}
            >
              Check API Health
            </Button>
          </Group>
        </GlassCard>

        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          <GlassCard hoverable delay={0.05}>
            <Group justify="space-between" mb="sm">
              <ThemeIcon variant="light" color="cyanAccent" size="lg" radius="md">
                <IconServer size={20} />
              </ThemeIcon>
              <Badge color={isError ? 'red' : data?.success ? 'teal' : 'gray'} variant="dot">
                {isError ? 'Offline' : data?.success ? 'Connected' : 'Checking'}
              </Badge>
            </Group>
            <Text fw={600} mb={4}>
              Backend API Status
            </Text>
            {isLoading ? (
              <LoadingState rows={2} height={18} />
            ) : isError ? (
              <Text size="sm" c="red.4">
                Unable to reach API at {import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'}.
                Start the server to verify live connection.
              </Text>
            ) : (
              <Text size="sm" c="dimmed">
                {data?.message} (uptime: {data?.data.uptimeSeconds ?? 0}s)
              </Text>
            )}
          </GlassCard>

          <GlassCard hoverable delay={0.1}>
            <Group justify="space-between" mb="sm">
              <ThemeIcon variant="light" color="indigoViolet" size="lg" radius="md">
                <IconApi size={20} />
              </ThemeIcon>
              <Badge color="indigoViolet" variant="light">
                OpenAPI 3.0
              </Badge>
            </Group>
            <Text fw={600} mb={4}>
              Swagger Documentation
            </Text>
            <Text size="sm" c="dimmed">
              Interactive API docs configured at <code>/api-docs</code> with JWT Bearer support.
            </Text>
          </GlassCard>

          <GlassCard hoverable delay={0.15}>
            <Group justify="space-between" mb="sm">
              <ThemeIcon variant="light" color="violet" size="lg" radius="md">
                <IconDatabase size={20} />
              </ThemeIcon>
              <Badge color="violet" variant="light">
                Next: Phase 2
              </Badge>
            </Group>
            <Text fw={600} mb={4}>
              PostgreSQL & Prisma
            </Text>
            <Text size="sm" c="dimmed">
              Docker Compose PostgreSQL container configured. Prisma schema & migrations will be
              created in Phase 2.
            </Text>
          </GlassCard>
        </SimpleGrid>

        <GlassCard delay={0.2}>
          <Group gap="sm">
            <ThemeIcon variant="light" color="teal" size="md" radius="md">
              <IconShieldCheck size={18} />
            </ThemeIcon>
            <Text size="sm" c="dimmed">
              Design System active: Dark (#0B1020 / #151C30) & Light (#F5F7FC / #FFFFFF) themes with
              Indigo/Violet & Cyan accents, glassmorphism surfaces, and responsive drawer navigation.
            </Text>
          </Group>
        </GlassCard>
      </Stack>
    </Container>
  );
}

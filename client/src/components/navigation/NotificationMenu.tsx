import { ActionIcon, Badge, Group, Indicator, Menu, ScrollArea, Stack, Text } from '@mantine/core';
import { IconBell, IconChecks } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '@/services/endpoints';

export function NotificationMenu() {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await notificationsApi.list()).data.data,
    refetchInterval: 60_000,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const unreadCount = data?.unreadCount ?? 0;
  const items = data?.items ?? [];

  return (
    <Menu shadow="lg" width={320} position="bottom-end">
      <Menu.Target>
        <Indicator inline label={unreadCount} size={16} disabled={unreadCount === 0} color="cyanAccent">
          <ActionIcon variant="subtle" size="lg" radius="md" aria-label="Notifications">
            <IconBell size={18} stroke={1.8} />
          </ActionIcon>
        </Indicator>
      </Menu.Target>

      <Menu.Dropdown>
        <Group justify="space-between" px="sm" py="xs">
          <Text fw={700} size="sm">
            Notifications
          </Text>
          {unreadCount > 0 && (
            <Badge
              variant="light"
              color="cyanAccent"
              style={{ cursor: 'pointer' }}
              leftSection={<IconChecks size={12} />}
              onClick={() => markAllMutation.mutate()}
            >
              Mark all read
            </Badge>
          )}
        </Group>
        <Menu.Divider />
        <ScrollArea h={260}>
          {items.length === 0 ? (
            <Text size="xs" c="dimmed" ta="center" py="lg">
              No notifications yet.
            </Text>
          ) : (
            <Stack gap={2} p={4}>
              {items.map((n) => (
                <Menu.Item
                  key={n.id}
                  onClick={() => !n.isRead && markReadMutation.mutate(n.id)}
                  style={{
                    backgroundColor: n.isRead ? 'transparent' : 'rgba(129, 140, 248, 0.1)',
                    borderRadius: 8,
                  }}
                >
                  <Group justify="space-between" wrap="nowrap" gap="xs">
                    <Text size="xs" fw={n.isRead ? 500 : 700} lineClamp={1}>
                      {n.title}
                    </Text>
                    {!n.isRead && <Badge size="xs" color="cyanAccent" variant="dot" />}
                  </Group>
                  <Text size="xs" c="dimmed" lineClamp={2}>
                    {n.message}
                  </Text>
                </Menu.Item>
              ))}
            </Stack>
          )}
        </ScrollArea>
      </Menu.Dropdown>
    </Menu>
  );
}

import { ReactNode } from 'react';
import {
  AppShell,
  Burger,
  Group,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconBell,
  IconCalendar,
  IconChartBar,
  IconChecklist,
  IconFlame,
  IconLayoutDashboard,
  IconSettings,
  IconTarget,
} from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { NotificationMenu } from '@/components/navigation/NotificationMenu';
import { UserMenu } from '@/components/navigation/UserMenu';

interface AppLayoutProps {
  children: ReactNode;
}

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: IconLayoutDashboard },
  { label: 'Habits', path: '/habits', icon: IconChecklist },
  { label: 'Calendar', path: '/calendar', icon: IconCalendar },
  { label: 'Analytics', path: '/analytics', icon: IconChartBar },
  { label: 'Goals & Badges', path: '/goals', icon: IconTarget },
  { label: 'Reminders', path: '/reminders', icon: IconBell },
  { label: 'Settings', path: '/settings', icon: IconSettings },
];

export function AppLayout({ children }: AppLayoutProps) {
  const [opened, { toggle, close }] = useDisclosure();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 250,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      <AppShell.Header
        className="glass-surface"
        style={{ borderTop: 0, borderLeft: 0, borderRight: 0 }}
      >
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Toggle navigation" />
            <Group gap="xs" style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
              <ThemeIcon
                size={34}
                radius="md"
                variant="gradient"
                gradient={{ from: 'indigoViolet.5', to: 'cyanAccent.5', deg: 135 }}
              >
                <IconFlame size={20} />
              </ThemeIcon>
              <Text fw={800} size="lg" style={{ letterSpacing: '-0.02em' }}>
                HabitFlow
              </Text>
            </Group>
          </Group>

          <Group gap="xs">
            <NotificationMenu />
            <ThemeToggle />
            <UserMenu />
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar
        p="md"
        className="glass-surface"
        style={{ borderTop: 0, borderBottom: 0, borderLeft: 0 }}
      >
        <AppShell.Section grow component={ScrollArea}>
          <Stack gap={6}>
            <Text size="xs" fw={600} c="dimmed" tt="uppercase" px="xs" mb={4}>
              Workspace
            </Text>
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                label={item.label}
                leftSection={<item.icon size={18} stroke={1.7} />}
                active={location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)}
                onClick={() => {
                  navigate(item.path);
                  close();
                }}
                variant="light"
                style={{ borderRadius: 'var(--mantine-radius-md)' }}
              />
            ))}
          </Stack>
        </AppShell.Section>

        <AppShell.Section pt="md" style={{ borderTop: '1px solid rgba(148, 163, 184, 0.14)' }}>
          <Text size="xs" c="dimmed">
            HabitFlow SaaS • v1.0
          </Text>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          {children}
        </motion.div>
      </AppShell.Main>
    </AppShell>
  );
}

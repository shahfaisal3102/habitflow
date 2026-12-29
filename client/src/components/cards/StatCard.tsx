import { ReactNode } from 'react';
import { Group, Text, ThemeIcon } from '@mantine/core';
import { GlassCard } from '@/components/common/GlassCard';

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  color?: string;
  delay?: number;
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  color = 'indigoViolet',
  delay = 0,
}: StatCardProps) {
  return (
    <GlassCard hoverable delay={delay} p="md" h={100}>
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <div>
          <Text size="12px" c="dimmed" fw={600} tt="uppercase">
            {label}
          </Text>
          <Text fw={800} size="xl" mt={4}>
            {value}
          </Text>
          {subtitle && (
            <Text size="xs" c="dimmed" mt={2}>
              {subtitle}
            </Text>
          )}
        </div>
        <ThemeIcon variant="light" color={color} size={42} radius="md">
          {icon}
        </ThemeIcon>
      </Group>
    </GlassCard>
  );
}

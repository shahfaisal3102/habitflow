import { Center, RingProgress, Stack, Text } from '@mantine/core';

interface ProgressRingProps {
  value: number;
  label: string;
  sublabel?: string;
  size?: number;
  color?: string;
}

export function ProgressRing({
  value,
  label,
  sublabel,
  size = 136,
  color = 'indigoViolet',
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <RingProgress
      size={size}
      thickness={12}
      roundCaps
      sections={[{ value: clamped, color }]}
      label={
        <Center>
          <Stack gap={0} align="center">
            <Text fw={800} size="lg">
              {clamped}%
            </Text>
            <Text size="xs" c="dimmed">
              {label}
            </Text>
            {sublabel && (
              <Text size="10px" c="dimmed">
                {sublabel}
              </Text>
            )}
          </Stack>
        </Center>
      }
    />
  );
}

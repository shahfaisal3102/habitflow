import { Skeleton, Stack } from '@mantine/core';

interface LoadingStateProps {
  rows?: number;
  height?: number;
}

export function LoadingState({ rows = 3, height = 56 }: LoadingStateProps) {
  return (
    <Stack gap="sm" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, idx) => (
        <Skeleton key={idx} height={height} radius="lg" animate />
      ))}
    </Stack>
  );
}

import { Box, Group, Text, Tooltip } from '@mantine/core';

interface HeatmapCell {
  date: string;
  count: number;
  level: number;
}

interface CalendarHeatmapProps {
  cells: HeatmapCell[];
  onSelectDate?: (date: string) => void;
}

const LEVEL_COLORS = [
  'rgba(148, 163, 184, 0.14)',
  'rgba(129, 140, 248, 0.35)',
  'rgba(129, 140, 248, 0.58)',
  'rgba(99, 102, 241, 0.82)',
  '#06B6D4',
];

export function CalendarHeatmap({ cells, onSelectDate }: CalendarHeatmapProps) {
  return (
    <Box style={{ overflowX: 'auto' }}>
      <Box
        style={{
          display: 'grid',
          gridTemplateRows: 'repeat(7, 13px)',
          gridAutoFlow: 'column',
          gap: 4,
          width: 'max-content',
          paddingBottom: 6,
        }}
      >
        {cells.map((cell) => (
          <Tooltip key={cell.date} label={`${cell.date}: ${cell.count} completions`} withArrow>
            <Box
              onClick={() => onSelectDate?.(cell.date)}
              style={{
                width: 13,
                height: 13,
                borderRadius: 3,
                backgroundColor: LEVEL_COLORS[cell.level] ?? LEVEL_COLORS[0],
                cursor: onSelectDate ? 'pointer' : 'default',
              }}
            />
          </Tooltip>
        ))}
      </Box>
      <Group justify="flex-end" gap={6} mt="xs">
        <Text size="xs" c="dimmed">
          Less
        </Text>
        {LEVEL_COLORS.map((color, idx) => (
          <Box key={idx} w={11} h={11} style={{ borderRadius: 3, backgroundColor: color }} />
        ))}
        <Text size="xs" c="dimmed">
          More
        </Text>
      </Group>
    </Box>
  );
}

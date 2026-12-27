import { Box } from '@mantine/core';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface AnalyticsChartProps {
  data: Array<Record<string, unknown>>;
  xKey: string;
  yKey: string;
  type?: 'area' | 'bar';
  color?: string;
  height?: number;
  unit?: string;
}

export function AnalyticsChart({
  data,
  xKey,
  yKey,
  type = 'area',
  color = '#818CF8',
  height = 240,
  unit = '',
}: AnalyticsChartProps) {
  return (
    <Box h={height} w="100%">
      <ResponsiveContainer width="100%" height="100%">
        {type === 'area' ? (
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="habitFlowGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.45} />
                <stop offset="95%" stopColor={color} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
            <XAxis dataKey={xKey} stroke="#94a3b8" fontSize={12} tickLine={false} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
            <Tooltip
              contentStyle={{
                background: 'rgba(21, 28, 48, 0.92)',
                border: '1px solid rgba(129, 140, 248, 0.3)',
                borderRadius: 10,
                color: '#f8fafc',
              }}
              formatter={(val: number) => [`${val}${unit}`, yKey]}
            />
            <Area
              type="monotone"
              dataKey={yKey}
              stroke={color}
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#habitFlowGrad)"
            />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
            <XAxis dataKey={xKey} stroke="#94a3b8" fontSize={12} tickLine={false} />
            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
            <Tooltip
              contentStyle={{
                background: 'rgba(21, 28, 48, 0.92)',
                border: '1px solid rgba(129, 140, 248, 0.3)',
                borderRadius: 10,
                color: '#f8fafc',
              }}
            />
            <Bar dataKey={yKey} fill={color} radius={[6, 6, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </Box>
  );
}

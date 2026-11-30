import { theme } from 'antd';
import type { ReactNode } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface SeriesDef {
  key: string;
  name: string;
  color: string;
}

/** Ant Design 토큰 색을 쓰는 공통 선 그래프. */
export function TrendChart({
  data,
  series,
  xKey = 'label',
  height = 260,
  yFormatter,
}: {
  data: Record<string, string | number>[];
  series: SeriesDef[];
  xKey?: string;
  height?: number;
  yFormatter?: (v: number) => string;
}): ReactNode {
  const { token } = theme.useToken();
  const axis = { fontSize: 12, fill: token.colorTextSecondary };
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid stroke={token.colorBorderSecondary} vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={axis}
          tickLine={false}
          axisLine={{ stroke: token.colorBorder }}
          minTickGap={16}
        />
        <YAxis
          tick={axis}
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={yFormatter}
        />
        <Tooltip
          contentStyle={{
            background: token.colorBgElevated,
            border: `1px solid ${token.colorBorderSecondary}`,
            borderRadius: token.borderRadius,
          }}
        />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

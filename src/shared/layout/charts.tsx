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
import type { ChartRow } from '../format/timeseries';

export interface SeriesDef {
  key: string;
  name: string;
  color: string;
}

/** 점을 찍어도 선이 붐비지 않는 구간 수. 시간 단위(최대 72)와 하루 단위(최대 92)를 덮는다. */
const MAX_DOTTED_POINTS = 96;

/**
 * Ant Design 토큰 색을 쓰는 공통 선 그래프.
 * 값이 null인 칸에서는 선이 끊긴다. 외딴 값도 보이게 점을 찍는다.
 * 건수 차트가 기본이라 눈금은 정수만 쓰고, 소수가 필요한 값은 `allowDecimals`를 켠다.
 */
export function TrendChart({
  data,
  series,
  xKey = 'label',
  height = 260,
  yFormatter,
  allowDecimals = false,
}: {
  data: ChartRow[];
  series: SeriesDef[];
  xKey?: string;
  height?: number;
  yFormatter?: (v: number) => string;
  allowDecimals?: boolean;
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
          allowDecimals={allowDecimals}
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
            dot={data.length <= MAX_DOTTED_POINTS ? { r: 2 } : false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

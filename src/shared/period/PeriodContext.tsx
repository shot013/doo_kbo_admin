import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Dayjs } from 'dayjs';
import { intervalFor, resolvePeriod, type Period, type PeriodPreset } from './period';
import type { Interval } from '../api/types';

interface PeriodValue {
  period: Period;
  interval: Interval;
  custom: [Dayjs, Dayjs] | null;
  setPreset: (preset: PeriodPreset) => void;
  setCustom: (range: [Dayjs, Dayjs]) => void;
  refresh: () => void;
}

const Ctx = createContext<PeriodValue | null>(null);

export function PeriodProvider({ children }: { children: ReactNode }) {
  const [preset, setPresetState] = useState<PeriodPreset>('7d');
  const [custom, setCustomState] = useState<[Dayjs, Dayjs] | null>(null);
  const [tick, setTick] = useState(0);

  const value = useMemo<PeriodValue>(() => {
    const period = resolvePeriod(preset, undefined, custom ?? undefined);
    return {
      period,
      interval: intervalFor(period),
      custom,
      setPreset: (p) => setPresetState(p),
      setCustom: (r) => {
        setCustomState(r);
        setPresetState('custom');
      },
      // 기간 끝(to)을 지금으로 다시 계산해 쿼리 키가 바뀌게 한다.
      refresh: () => setTick((t) => t + 1),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, custom, tick]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePeriod(): PeriodValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('PeriodProvider 밖에서 usePeriod를 썼어요.');
  return ctx;
}

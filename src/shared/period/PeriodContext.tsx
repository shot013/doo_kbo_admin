import { useQueryClient } from '@tanstack/react-query';
import dayjs, { type Dayjs } from 'dayjs';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { intervalFor, resolvePeriod, type Period, type PeriodPreset } from './period';
import type { Interval } from '../api/types';

interface PeriodValue {
  period: Period;
  interval: Interval;
  custom: [Dayjs, Dayjs] | null;
  setPreset: (preset: PeriodPreset) => void;
  setCustom: (range: [Dayjs, Dayjs]) => void;
  /** 기간 끝을 지금으로 다시 잡고, 받아 둔 데이터를 모두 다시 받는다. */
  refresh: () => void;
}

const Ctx = createContext<PeriodValue | null>(null);

export function PeriodProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [preset, setPresetState] = useState<PeriodPreset>('7d');
  const [custom, setCustomState] = useState<[Dayjs, Dayjs] | null>(null);
  const [now, setNow] = useState(() => dayjs());

  const setPreset = useCallback((p: PeriodPreset) => {
    setPresetState(p);
    setNow(dayjs());
  }, []);
  const setCustom = useCallback((r: [Dayjs, Dayjs]) => {
    setCustomState(r);
    setPresetState('custom');
    setNow(dayjs());
  }, []);
  const refresh = useCallback(() => {
    setNow(dayjs());
    // 끝이 고정된 기간(지난 날짜만 고른 직접 선택)은 쿼리 키가 그대로라 직접 다시 받는다.
    void queryClient.invalidateQueries();
  }, [queryClient]);

  const value = useMemo<PeriodValue>(() => {
    const period = resolvePeriod(preset, now, custom ?? undefined);
    return { period, interval: intervalFor(period), custom, setPreset, setCustom, refresh };
  }, [preset, now, custom, setPreset, setCustom, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePeriod(): PeriodValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('PeriodProvider 밖에서 usePeriod를 썼어요.');
  return ctx;
}

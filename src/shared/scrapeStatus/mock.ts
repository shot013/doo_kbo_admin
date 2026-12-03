import dayjs from 'dayjs';
import { registerMocks } from '../api/mockRegistry';
import { KST } from '../format/format';
import type { ScrapeStatusItem, ScrapeStatusResponse } from './types';

/** 선수 이동 수집 회차(9시 30분~21시 30분 매시 30분) 중 지금 이전의 가장 최근 회차와 다음 회차. */
function playerMovementSlots() {
  const slots = [-1, 0, 1].flatMap((day) =>
    Array.from({ length: 13 }, (_, i) =>
      dayjs()
        .tz(KST)
        .add(day, 'day')
        .hour(9 + i)
        .minute(30)
        .second(0)
        .millisecond(0),
    ),
  );
  const now = dayjs();
  const last = slots.filter((t) => !t.isAfter(now)).pop() ?? null;
  const next = slots.find((t) => t.isAfter(now)) ?? null;
  return { last, next };
}

/** 지금 이전의 가장 최근 HH:mm(KST) 회차. */
function lastAt(hour: number, minute = 0) {
  const now = dayjs().tz(KST);
  const t = now.hour(hour).minute(minute).second(0).millisecond(0);
  return t.isAfter(now) ? t.subtract(1, 'day') : t;
}

const iso = (t: dayjs.Dayjs | null) => (t ? t.toISOString() : null);

function item(
  sourceName: string,
  schedule: ScrapeStatusItem['schedule'],
  state: ScrapeStatusItem['state'],
  o: {
    lastRun?: dayjs.Dayjs | null;
    lastSuccess?: dayjs.Dayjs | null;
    fails?: number;
    expected?: dayjs.Dayjs | null;
    next?: dayjs.Dayjs | null;
  } = {},
): ScrapeStatusItem {
  const lastRun = o.lastRun === undefined ? (o.expected ?? null) : o.lastRun;
  const fails = o.fails ?? 0;
  return {
    sourceName,
    schedule,
    state,
    lastRunAt: iso(lastRun),
    lastStatus: lastRun ? (fails ? 'failed' : 'success') : null,
    lastSuccessAt: iso(o.lastSuccess === undefined ? lastRun : o.lastSuccess),
    consecutiveFailures: fails,
    expectedAt: iso(o.expected ?? null),
    nextExpectedAt: iso(o.next ?? (o.expected ? o.expected.add(1, 'day') : null)),
  };
}

// 예시 데이터: 기본은 멈춤 1개 + 연속 실패 1개(비시즌). 주소에 ?mockScrape=ok를 붙이면 모두 정상.
registerMocks({
  '/admin/scrape/status': (): ScrapeStatusResponse => {
    const allOk = new URLSearchParams(window.location.search).get('mockScrape') === 'ok';
    const at17 = lastAt(17);
    const failing = !allOk;
    const movement = playerMovementSlots();
    return {
      checkedAt: dayjs().toISOString(),
      inSeason: false,
      items: [
        item('kbo-schedule', 'SCHEDULED', 'OK', { expected: at17 }),
        allOk
          ? item('kbo-team-rank', 'SCHEDULED', 'OK', { expected: at17 })
          : item('kbo-team-rank', 'SCHEDULED', 'STALLED', {
              expected: at17,
              lastRun: at17.subtract(2, 'day'),
            }),
        failing
          ? item('kbo-season-stats', 'SCHEDULED', 'FAILING', {
              expected: at17,
              fails: 3,
              lastSuccess: at17.subtract(3, 'day'),
            })
          : item('kbo-season-stats', 'SCHEDULED', 'OK', { expected: at17 }),
        item('kbo-game-preview', 'SCHEDULED', 'OK', { expected: lastAt(9) }),
        item('kbo-player-roster', 'SCHEDULED', 'OK', { expected: lastAt(18) }),
        item('kbo-player-movements', 'SCHEDULED', 'OK', {
          expected: movement.last,
          next: movement.next,
        }),
        item('naver-box-score', 'GAME_DAY', 'IDLE', { lastRun: dayjs('2026-10-31T13:00:00Z') }),
        item('naver-play-by-play', 'GAME_DAY', 'IDLE', { lastRun: dayjs('2026-10-31T16:00:00Z') }),
        item('naver-box-score-backfill', 'MANUAL', 'MANUAL', {
          lastRun: dayjs('2026-11-20T05:12:00Z'),
        }),
        item('naver-play-by-play-backfill', 'MANUAL', 'MANUAL', { lastRun: null }),
      ],
    };
  },
});

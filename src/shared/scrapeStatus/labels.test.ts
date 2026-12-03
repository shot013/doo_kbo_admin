import { describe, expect, it } from 'vitest';
import {
  alertTitle,
  cycleLabel,
  isProblem,
  okDescription,
  problemReason,
  sortByProblem,
  sourceLabel,
  stateTag,
} from './labels';
import type { ScrapeStatusItem } from './types';

const item = (p: Partial<ScrapeStatusItem>): ScrapeStatusItem => ({
  sourceName: 'kbo-team-rank',
  schedule: 'SCHEDULED',
  state: 'OK',
  lastRunAt: null,
  lastStatus: null,
  lastSuccessAt: null,
  consecutiveFailures: 0,
  expectedAt: null,
  nextExpectedAt: null,
  ...p,
});

describe('scrape status labels', () => {
  it('소스 이름을 한국어로, 모르는 이름은 그대로', () => {
    expect(sourceLabel('kbo-team-rank')).toBe('팀 순위');
    expect(sourceLabel('kbo-player-movements')).toBe('선수 이동');
    expect(sourceLabel('new-source')).toBe('new-source');
  });

  it('주기는 시즌 여부에 따라, 모르는 소스는 schedule로', () => {
    expect(cycleLabel(item({}), false)).toBe('비시즌 매일 17시');
    expect(cycleLabel(item({}), true)).toBe('17시~1시 매시간');
    expect(cycleLabel(item({ sourceName: 'kbo-player-movements' }), false)).toBe(
      '9시 30분~21시 30분 매시간',
    );
    expect(cycleLabel(item({ sourceName: 'x', schedule: 'MANUAL' }), true)).toBe('수동');
  });

  it('상태 태그와 이유 (시각은 KST)', () => {
    expect(stateTag(item({ state: 'FAILING', consecutiveFailures: 3 })).text).toBe('3회 연속 실패');
    expect(problemReason(item({ state: 'STALLED', expectedAt: '2026-11-30T08:00:00Z' }))).toBe(
      '11/30 17:00 회차가 돌지 않았어요',
    );
    expect(problemReason(item({ state: 'FAILING' }))).toBe('성공한 기록이 없어요');
    expect(problemReason(item({ state: 'IDLE' }))).toBeNull();
  });

  it('문제 있는 소스를 위로, 같은 상태는 순서 유지', () => {
    const sorted = sortByProblem([
      item({ sourceName: 'a', state: 'MANUAL' }),
      item({ sourceName: 'b', state: 'OK' }),
      item({ sourceName: 'c', state: 'FAILING' }),
      item({ sourceName: 'd', state: 'OK' }),
      item({ sourceName: 'e', state: 'STALLED' }),
    ]);
    expect(sorted.map((i) => i.sourceName)).toEqual(['e', 'c', 'b', 'd', 'a']);
  });

  it('알림 제목', () => {
    expect(alertTitle(2)).toBe('스크래핑 2개가 예정대로 돌지 않아요');
    expect(alertTitle(0)).toBe('스크래핑이 모두 예정대로 돌고 있어요');
  });

  it('멈춤·연속 실패만 문제로 본다', () => {
    expect(
      ['STALLED', 'FAILING', 'OK', 'IDLE', 'MANUAL'].map((state) =>
        isProblem(item({ state: state as ScrapeStatusItem['state'] })),
      ),
    ).toEqual([true, true, false, false, false]);
  });

  it('정상 안내는 시즌 여부와 기준 시각(KST)', () => {
    const at = '2026-12-01T03:10:00Z';
    expect(okDescription({ checkedAt: at, inSeason: false, items: [] })).toBe(
      '비시즌이라 일정·순위·시즌 기록은 하루 한 번(17시) 돌아요. 기준 12/01 12:10',
    );
    expect(okDescription({ checkedAt: at, inSeason: true, items: [] })).toContain('매시간');
  });
});

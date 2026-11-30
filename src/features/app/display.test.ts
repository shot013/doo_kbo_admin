import { describe, expect, it } from 'vitest';
import { actionLabel, errorTypeColor, screenLabel, toShares } from './display';

describe('screenLabel / actionLabel', () => {
  it('알려진 이름은 한국어로, 모르는 이름은 원본으로 보인다', () => {
    expect(screenLabel('gameSummary')).toBe('경기 요약');
    expect(screenLabel('newScreen')).toBe('newScreen');
    expect(screenLabel(null)).toBe('(첫 화면)');
    expect(actionLabel('attendance_check')).toBe('직관 체크');
    expect(actionLabel('unknown_action')).toBe('unknown_action');
  });
});

describe('toShares', () => {
  it('백분율로 바꾸고 많은 순으로 정렬한다', () => {
    const rows = [
      { k: 'a', v: 10 },
      { k: 'b', v: 30 },
      { k: 'c', v: 60 },
    ];
    expect(
      toShares(
        rows,
        (r) => r.k,
        (r) => r.v,
      ),
    ).toEqual([
      { label: 'c', percent: 60 },
      { label: 'b', percent: 30 },
      { label: 'a', percent: 10 },
    ]);
  });

  it('limit을 넘는 나머지는 기타로 묶는다', () => {
    const rows = [5, 4, 1].map((v, i) => ({ k: String(i), v }));
    expect(
      toShares(
        rows,
        (r) => r.k,
        (r) => r.v,
        1,
      ),
    ).toEqual([
      { label: '0', percent: 50 },
      { label: '기타', percent: 50 },
    ]);
  });

  it('합계가 0이면 빈 목록', () => {
    expect(
      toShares(
        [{ v: 0 }],
        () => 'x',
        (r) => r.v,
      ),
    ).toEqual([]);
  });
});

describe('errorTypeColor', () => {
  it('처리되지 않은 예외는 error, 나머지는 warning', () => {
    expect(errorTypeColor('UNHANDLED')).toBe('error');
    expect(errorTypeColor('API_TIMEOUT')).toBe('warning');
  });
});

import { describe, expect, it } from 'vitest';
import {
  actionLabel,
  errorLabel,
  errorScreenLabel,
  errorTypeColor,
  osLabel,
  paramLabel,
  platformLabel,
  screenLabel,
  toShares,
  totalCount,
} from './display';

describe('screenLabel / actionLabel', () => {
  it('알려진 이름은 한국어로, 모르는 이름은 원본으로 보인다', () => {
    expect(screenLabel('gameSummary')).toBe('경기 요약');
    expect(screenLabel('newScreen')).toBe('newScreen');
    expect(screenLabel(null)).toBe('(첫 화면)');
    expect(actionLabel('attendance_check')).toBe('직관 체크');
    expect(actionLabel('unknown_action')).toBe('unknown_action');
    expect(actionLabel('favorite_team_set')).toBe('MY팀 설정');
    expect(actionLabel('entry_notice_shown')).toBe('진입 공지 노출');
    expect(actionLabel('entry_notice_confirm')).toBe('진입 공지 확인');
    expect(actionLabel('home_card_tap')).toBe('홈 카드 누름');
    expect(screenLabel('playerMovements')).toBe('전력 보강 현황');
    expect(errorLabel('uncaught_error')).toBe('처리되지 않은 오류');
    expect(errorLabel('new_error')).toBe('new_error');
  });
});

describe('기록 질문과 함께 온 값', () => {
  it('기록 질문 액션과 화면 이름', () => {
    expect(
      ['ask_submit', 'ask_answered', 'ask_failed', 'ask_feedback'].map((n) => actionLabel(n)),
    ).toEqual(['기록 질문 보냄', '기록 질문 답변 받음', '기록 질문 실패', '기록 질문 답변 평가']);
    expect(screenLabel('askRecord')).toBe('기록 질문');
  });

  it('같은 이름의 값도 액션마다 다르게 읽는다', () => {
    expect(paramLabel('ask_submit', 'source', 'typed')).toEqual({
      label: '방법',
      text: '직접 입력',
    });
    expect(paramLabel('attendance_check', 'source', 'home')).toEqual({
      label: '누른 곳',
      text: '홈',
    });
    expect(paramLabel('favorite_team_set', 'teamCode', 'SK').text).toBe('SSG');
    expect(paramLabel('ask_failed', 'reason', 'ip_minute').text).toBe('1분 횟수 초과');
  });

  it('이름표에 없는 이름과 값은 원본을 그대로 보인다', () => {
    expect(paramLabel('ask_submit', 'source', 'voice')).toEqual({ label: '방법', text: 'voice' });
    expect(paramLabel('share_tap', 'target', 'kakao')).toEqual({ label: 'target', text: 'kakao' });
    expect(paramLabel(null, 'path', '/games')).toEqual({ label: 'path', text: '/games' });
    expect(paramLabel('ask_submit', 'source', 'constructor').text).toBe('constructor');
    expect(paramLabel('constructor', 'name', 'x')).toEqual({ label: 'name', text: 'x' });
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
  it('API 오류는 warning, 앱 코드 오류는 error', () => {
    expect(errorTypeColor('api_error')).toBe('warning');
    expect(errorTypeColor('flutter_error')).toBe('error');
    expect(errorTypeColor('uncaught_error')).toBe('error');
  });
});

describe('오류 화면과 OS 표시', () => {
  it('화면 정보가 없는 오류는 첫 화면이 아니라 정보 없음이다', () => {
    expect(errorScreenLabel(null)).toBe('정보 없음');
    expect(errorScreenLabel('gameSummary')).toBe('경기 요약');
  });

  it('OS 버전이 비어도 null이라고 보이지 않는다', () => {
    expect(osLabel('android', null)).toBe('Android (버전 정보 없음)');
    expect(osLabel('ios', '18.1')).toBe('iOS 18.1');
  });
});

describe('platformLabel', () => {
  it('알려진 플랫폼은 표기 이름으로, 모르는 플랫폼은 원본으로 보인다', () => {
    expect(platformLabel('ios')).toBe('iOS');
    expect(platformLabel('android')).toBe('Android');
    expect(platformLabel('web')).toBe('web');
  });
});

describe('totalCount', () => {
  it('기록이 없는 기간은 빈 화면이 아니라 0으로 보이도록 0을 돌려준다', () => {
    expect(totalCount([], (r: { count: number }) => r.count)).toBe(0);
    expect(totalCount([{ count: 3 }, { count: 4 }], (r) => r.count)).toBe(7);
  });
});

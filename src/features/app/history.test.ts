import { describe, expect, it } from 'vitest';
import {
  dayLine,
  eventLine,
  flattenPages,
  groupBySession,
  isNewInstall,
  kstDay,
  paramItems,
  sessionMeta,
  sessionTitle,
  shortId,
  startsNewDay,
} from './history';
import type { AppInstallEvent } from './types';

let nextId = 100;
/** 한국 시간 '12-17 14:45'로 기록 하나를 만든다. */
function ev(
  kst: string,
  type: AppInstallEvent['type'],
  f: Partial<AppInstallEvent> = {},
): AppInstallEvent {
  const [md, hm] = kst.split(' ');
  return {
    id: (nextId -= 1),
    occurredAt: new Date(`2026-${md}T${hm}:00+09:00`).toISOString(),
    type,
    name: null,
    route: null,
    previousRoute: null,
    message: null,
    params: null,
    sessionId: 's1',
    appVersion: '2.3.1',
    platform: 'android',
    osVersion: '14',
    ...f,
  };
}

describe('shortId / isNewInstall / dayLine', () => {
  it('설치 id 앞 8자리', () => {
    expect(shortId('b71c02d4-6a1e-4f0b-9c3d-2e8a71f05b19')).toBe('b71c02d4');
  });

  it('처음 본 날이 조회 기간 첫날(한국 날짜) 이후면 새 설치다', () => {
    // 2026-12-12 00:00 KST = 2026-12-11T15:00Z
    const from = '2026-12-11T15:00:00.000Z';
    expect(isNewInstall('2026-12-12', from)).toBe(true);
    expect(isNewInstall('2026-12-18', from)).toBe(true);
    expect(isNewInstall('2026-12-11', from)).toBe(false);
  });

  it('한국 날짜는 UTC 15시부터 다음 날이다', () => {
    expect(kstDay('2026-12-14T14:59:00.000Z')).toBe('2026-12-14');
    expect(kstDay('2026-12-14T15:00:00.000Z')).toBe('2026-12-15');
  });

  it('날짜 줄은 한국 날짜와 요일', () => {
    expect(dayLine('2026-12-14T15:30:00.000Z')).toBe('12/15 (화)');
  });
});

describe('groupBySession', () => {
  const s9 = [
    ev('12-17 14:52', 'screen', { route: 'home', previousRoute: 'records', sessionId: 's9' }),
    ev('12-17 14:45', 'start', { sessionId: 's9' }),
  ];
  const s8 = [
    ev('12-16 19:03', 'action', { sessionId: 's8', appVersion: '2.3.0' }),
    ev('12-16 19:02', 'start', { sessionId: 's8', appVersion: '2.3.0' }),
  ];

  it('실행이 이어지는 구간별로 묶고 시작 시각을 머리에 적는다', () => {
    const groups = groupBySession([...s9, ...s8], false, false);
    expect(groups.map((g) => g.sessionId)).toEqual(['s9', 's8']);
    expect(sessionTitle(groups[0])).toEqual({ strong: '12/17 14:45 실행' });
    expect(sessionMeta(groups[1])).toBe('2.3.0 · 기록 2개');
  });

  it('이전 기록이 남았고 시작 기록을 아직 못 불러온 맨 끝 실행은 "이상"과 안내를 단다', () => {
    const groups = groupBySession([...s9, s8[0]], true, false);
    expect(groups[1].head).toBe('notLoaded');
    expect(sessionTitle(groups[1])).toEqual({
      strong: '실행',
      rest: '시작 시각은 이전 기록에 있어요',
    });
    expect(sessionMeta(groups[1])).toBe('2.3.0 · 기록 1개 이상');
    expect(groups[0].partial).toBe(false);
  });

  it('끝까지 불러왔는데 시작 기록이 없으면 가장 이른 기록 시각부터라고 적고 "이상"을 붙이지 않는다', () => {
    const groups = groupBySession([...s9, s8[0]], false, false);
    expect(groups[1].head).toBe('noStart');
    expect(sessionTitle(groups[1])).toEqual({ strong: '12/16 19:03부터', rest: '시작 기록 없음' });
    expect(sessionMeta(groups[1])).toBe('2.3.0 · 기록 1개');
  });

  it('더 새 기록이 남았으면 맨 앞 실행에 "이상"을 붙인다', () => {
    const groups = groupBySession(s9, false, true);
    expect(groups[0].partial).toBe(true);
    expect(groups[0].head).toBe('started');
  });

  it('날짜가 바뀌는 실행을 알아본다', () => {
    const long = [
      ev('12-15 22:15', 'screen', { sessionId: 'u2' }),
      ev('12-13 22:40', 'action', { sessionId: 'u2' }),
    ];
    expect(groupBySession(long, false, false)[0].multiDay).toBe(true);
    expect(groupBySession(s9, false, false)[0].multiDay).toBe(false);
  });

  it('여러 날에 걸친 실행은 첫 줄과 날짜가 바뀌는 줄에만 날짜 줄을 넣는다', () => {
    const long = groupBySession(
      [
        ev('12-15 22:15', 'screen', { sessionId: 'u2' }),
        ev('12-15 22:14', 'screen', { sessionId: 'u2' }),
        ev('12-14 23:50', 'screen', { sessionId: 'u2' }),
      ],
      false,
      false,
    )[0];
    expect([0, 1, 2].map((i) => startsNewDay(long, i))).toEqual([true, false, true]);
    const oneDay = groupBySession(s9, false, false)[0];
    expect(startsNewDay(oneDay, 0)).toBe(false);
  });
});

describe('paramItems', () => {
  it('20자를 넘는 값은 줄이고 전체 값을 따로 둔다', () => {
    expect(
      paramItems('new_action', {
        gameId: '20260927HHSS0-doubleheader-2',
        noticeId: 3,
        empty: null,
      }),
    ).toEqual([
      {
        key: 'gameId',
        label: 'gameId',
        text: '20260927HHSS0-double…',
        full: '20260927HHSS0-doubleheader-2',
      },
      { key: 'noticeId', label: 'noticeId', text: '3' },
    ]);
  });

  it('값이 없으면 빈 목록', () => {
    expect(paramItems('ask_submit', null)).toEqual([]);
  });

  it('이름표에 있는 이름과 값은 한국어로 바꾼다', () => {
    expect(paramItems('entry_notice_shown', { noticeId: 3, noticeType: 'etc' })).toEqual([
      { key: 'noticeId', label: '공지 번호', text: '3' },
      { key: 'noticeType', label: '종류', text: '그 외' },
    ]);
  });
});

describe('eventLine', () => {
  it('시작', () => {
    expect(eventLine(ev('12-17 14:45', 'start')).main).toBe('앱 시작');
  });

  it('화면은 이름 ← 직전 화면, 직전이 없으면 첫 화면', () => {
    expect(
      eventLine(ev('12-17 14:46', 'screen', { route: 'records', previousRoute: 'home' })),
    ).toEqual({ main: '기록', sub: '← 홈(오늘 경기)', params: [] });
    expect(eventLine(ev('12-17 14:45', 'screen', { route: 'home' })).sub).toBe('· 첫 화면');
  });

  it('액션은 이름과 함께 온 값, 이름표에 없는 이름은 그대로', () => {
    expect(
      eventLine(
        ev('12-17 14:45', 'action', { name: 'favorite_team_set', params: { teamCode: 'LG' } }),
      ),
    ).toEqual({ main: 'MY팀 설정', params: [{ key: 'teamCode', label: '팀', text: 'LG' }] });
    expect(
      eventLine(
        ev('12-27 12:54', 'action', { name: 'ask_submit', params: { source: 'suggestion' } }),
      ),
    ).toEqual({
      main: '기록 질문 보냄',
      params: [{ key: 'source', label: '방법', text: '추천 질문' }],
    });
    expect(eventLine(ev('12-14 23:48', 'action', { name: 'share_tap' })).main).toBe('share_tap');
  });

  it('오류는 유형 · 화면 이름 + "화면" · 설명, 화면을 모르면 "화면 정보 없음"', () => {
    const api = ev('12-15 23:41', 'error', {
      name: 'api_error',
      route: 'playerMovements',
      message: 'HTTP 504',
      params: { message: 'HTTP 504', statusCode: 504, path: '/player-movements' },
    });
    expect(eventLine(api)).toEqual({
      main: 'API 오류 · 전력 보강 현황 화면 · HTTP 504',
      params: [{ key: 'path', label: '주소', text: '/player-movements' }],
    });
    const noRoute = ev('12-15 22:15', 'error', { name: 'uncaught_error', message: 'StateError' });
    expect(eventLine(noRoute).main).toBe('처리되지 않은 오류 · 화면 정보 없음 · StateError');
  });
});

describe('flattenPages', () => {
  it('묶음을 순서대로 잇고 겹친 기록은 한 번만 둔다', () => {
    const a = ev('12-17 14:52', 'screen');
    const b = ev('12-17 14:50', 'screen');
    const c = ev('12-17 14:45', 'start');
    expect(flattenPages([{ items: [a, b] }, { items: [b, c] }]).map((e) => e.id)).toEqual([
      a.id,
      b.id,
      c.id,
    ]);
  });
});

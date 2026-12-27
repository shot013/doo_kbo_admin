// 사용자 기록(KAN-135) 예시 데이터. 예시 데이터 모드에서 mock.ts만 불러온다.
// 설치 id는 모두 지어낸 값이다(저장소가 공개). 숫자와 흐름은 확정 디자인 예상도
// (figma-sample/install-history-workflow/design/)와 같고, 예상도의 "지금"(12/18 13:48)을 실제 지금으로 옮긴다.
import dayjs from 'dayjs';
import { KST } from '../../shared/format/format';
import type {
  AppError,
  AppEventType,
  AppInstall,
  AppInstallEvent,
  AppInstallEvents,
  AppInstallSummary,
} from './types';

const DESIGN_NOW = dayjs.tz('2026-12-18 13:48', KST);
const NOW = dayjs().second(0).millisecond(0);

/** 예상도 시각('12-17 14:45', 한국 시간)을 지금 기준의 같은 거리로 옮긴 ISO. */
const at = (s: string, sec = 0) =>
  NOW.subtract(DESIGN_NOW.diff(dayjs.tz(`2026-${s}`, KST), 'minute'), 'minute')
    .add(sec, 'second')
    .toISOString();
/** 예상도 날짜('2026-11-30')를 지금 기준의 같은 거리의 한국 날짜로. */
const date = (s: string) =>
  NOW.tz(KST)
    .subtract(DESIGN_NOW.startOf('day').diff(dayjs.tz(s, KST), 'day'), 'day')
    .format('YYYY-MM-DD');

export const MOCK_IDS = {
  listed: '3f2a9c1e-5b7d-4e21-a8c4-91d0b6e3f7a2',
  twoErrors: 'b71c02d4-6a1e-4f0b-9c3d-2e8a71f05b19',
  testDevice: '9e0d55a7-3c48-4a9e-b0f2-6d1e8c7a5b33',
  longRun: '07aa31f9-e2c6-4d83-9b51-c4f70a2e9d68',
  dateOnly: '5d8e1b70-94a3-4c2f-a6e9-0b7f3d1c8e45',
};

const HEX = '0123456789abcdef';
/** 겹치지 않는 지어낸 UUID v4 모양. */
function fakeId(seed: number): string {
  let x = (seed * 2654435761) >>> 0;
  const next = () => {
    x = (x ^ (x << 13)) >>> 0;
    x = (x ^ (x >>> 17)) >>> 0;
    x = (x ^ (x << 5)) >>> 0;
    return HEX[x % 16];
  };
  const part = (n: number) => Array.from({ length: n }, next).join('');
  return `${part(8)}-${part(4)}-4${part(3)}-a${part(3)}-${part(12)}`;
}

interface MockInstall extends AppInstall {
  /** 전체 기간 사용한 날(요약). */
  totalDays: number;
  /** 예상도 기준 마지막 사용 시각('12-18 13:41'). */
  last: string;
}

const install = (
  installId: string,
  firstSeenDate: string,
  last: string,
  activeDays: number,
  appVersion: string,
  osVersion: string,
  totalDays = activeDays,
): MockInstall => ({
  installId,
  firstSeenDate: date(firstSeenDate),
  lastUsedAt: at(last),
  lastUsedDate: dayjs(at(last)).tz(KST).format('YYYY-MM-DD'),
  activeDays,
  totalDays,
  last,
  appVersion,
  platform: 'android',
  osVersion,
});

const HEAD: MockInstall[] = [
  install(MOCK_IDS.listed, '2026-11-30', '12-18 13:41', 5, '2.3.1', '14', 9),
  install(fakeId(11), '2026-12-02', '12-18 12:08', 6, '2.3.1', '15'),
  install(fakeId(12), '2026-12-18', '12-18 11:52', 1, '2.3.1', '14'),
  install(fakeId(13), '2026-11-30', '12-18 09:30', 7, '2.3.1', '13', 12),
  install(fakeId(14), '2026-12-15', '12-18 08:17', 3, '2.3.1', '16'),
  install(fakeId(15), '2026-12-07', '12-18 00:26', 4, '2.3.1', '14'),
  install(fakeId(10), '2026-12-17', '12-17 21:30', 1, '2.3.1', '15'),
  install(fakeId(16), '2026-11-30', '12-17 20:02', 5, '2.3.1', '14'),
  install(MOCK_IDS.twoErrors, '2026-12-09', '12-17 14:52', 4, '2.3.1', '13', 5),
  install(fakeId(17), '2026-12-16', '12-17 12:44', 2, '2.3.1', '14'),
  install(fakeId(18), '2026-12-01', '12-17 08:05', 4, '2.3.0', '12'),
  install(fakeId(19), '2026-12-10', '12-16 23:18', 2, '2.3.0', '15'),
  install(fakeId(20), '2026-12-16', '12-16 22:40', 1, '2.3.0', '14'),
  install(fakeId(21), '2026-11-30', '12-16 19:27', 3, '2.3.0', '13'),
  install(MOCK_IDS.testDevice, '2026-12-15', '12-16 00:07', 2, '2.3.0', '16'),
  install(fakeId(22), '2026-12-15', '12-16 00:06', 2, '2.3.0', '16'),
  install(fakeId(23), '2026-12-08', '12-15 23:58', 1, '2.3.0', '16'),
  install(MOCK_IDS.longRun, '2026-12-13', '12-15 22:15', 3, '2.2.0', '12'),
  install(fakeId(24), '2026-12-04', '12-15 18:33', 3, '2.2.0', '14'),
  install(fakeId(25), '2026-12-01', '12-15 12:10', 2, '2.2.0', '13'),
];

const TAIL: MockInstall[] = Array.from({ length: 17 }, (_, i) => {
  const d = i < 3 ? '12-15' : i < 11 ? '12-14' : '12-13';
  const hour = i < 3 ? 11 - i : i < 11 ? 24 - i : 34 - i;
  return install(
    fakeId(40 + i),
    i === 5 ? '2026-12-14' : i % 3 === 0 ? '2026-12-05' : '2026-11-30',
    `${d} ${String(hour).padStart(2, '0')}:${String((i * 7 + 4) % 60).padStart(2, '0')}`,
    1 + (i % 2),
    i % 4 === 0 ? '2.2.0' : '2.0.2',
    String(12 + (i % 4)),
  );
});

/** 원본(90일)이 지워져 마지막 사용이 날짜만 남은 설치. 조회 기간이 90일보다 앞이면 목록에 섞인다. */
const DATE_ONLY: MockInstall[] = [
  {
    ...install(MOCK_IDS.dateOnly, '2026-08-30', '09-05 10:00', 4, '2.3.1', '12'),
    lastUsedAt: null,
  },
  { ...install(fakeId(63), '2026-09-01', '09-01 10:00', 1, '2.3.1', '14'), lastUsedAt: null },
];

export const MOCK_INSTALLS: MockInstall[] = [...HEAD, ...TAIL];

// ---- 기록 ----

interface Draft {
  at: string;
  type: AppEventType;
  name?: string | null;
  route?: string | null;
  previousRoute?: string | null;
  message?: string | null;
  params?: Record<string, unknown> | null;
}

const start = (t: string): Draft => ({ at: t, type: 'start', name: 'app_start' });
const screen = (t: string, route: string, previousRoute: string | null): Draft => ({
  at: t,
  type: 'screen',
  name: route,
  route,
  previousRoute,
});
const action = (t: string, name: string, params: Record<string, unknown>): Draft => ({
  at: t,
  type: 'action',
  name,
  params,
});
const error = (
  t: string,
  name: string,
  route: string | null,
  message: string,
  params: Record<string, unknown> | null = null,
): Draft => ({ at: t, type: 'error', name, route, message, params: { message, ...params } });

/** 실행 하나. drafts는 최신순으로 적고, 같은 분 안에서는 적은 순서대로 초를 줄여 순서를 지킨다. */
const run = (appVersion: string, drafts: Draft[]) => ({ appVersion, drafts });

const RANGE = 'RangeError (index): Invalid value: Not in inclusive range 0..19: 20';
const DIO =
  'DioException [bad response]: This exception was thrown because the response has a status code of 504 and RequestOptions.validateStatus was configured to throw for this status code. The status code of 504 has the following meaning: "Server error';
const HTTP504 = (route: string, path: string) =>
  error('', 'api_error', route, 'HTTP 504', { statusCode: 504, path });

/** 자동 테스트 기기처럼 몇 분 사이에 기록을 많이 보낸 구간(최신순). */
function testDeviceBurst(): Draft[] {
  const out: Draft[] = [];
  const routes = ['home', 'standings', 'records', 'gameSummary'];
  const errorsAt: Record<string, Draft> = {
    '12-16 00:07': { ...HTTP504('home', '/games'), at: '12-16 00:07' },
    '12-16 00:05': { ...HTTP504('home', '/games'), at: '12-16 00:05' },
    '12-16 00:03': { ...HTTP504('standings', '/standings'), at: '12-16 00:03' },
  };
  let t = dayjs.tz('2026-12-16 00:07', KST);
  const end = dayjs.tz('2026-12-15 23:44', KST);
  let i = 0;
  while (!t.isBefore(end)) {
    const label = t.format('MM-DD HH:mm');
    if (errorsAt[label]) out.push(errorsAt[label]);
    for (let k = 0; k < 5; k += 1) {
      const route = routes[(i + k) % routes.length];
      out.push(screen(label, route, routes[(i + k + 1) % routes.length]));
    }
    i += 1;
    t = t.subtract(1, 'minute');
  }
  return out;
}

const HISTORY: Record<string, ReturnType<typeof run>[]> = {
  [MOCK_IDS.twoErrors]: [
    run('2.3.1', [
      screen('12-17 14:52', 'home', 'askRecord'),
      action('12-17 14:51', 'ask_feedback', { rating: 'good', result: 'answered' }),
      action('12-17 14:51', 'ask_answered', { result: 'answered' }),
      action('12-17 14:51', 'ask_submit', { source: 'suggestion' }),
      action('12-17 14:50', 'ask_failed', { reason: 'offline' }),
      action('12-17 14:50', 'ask_submit', { source: 'typed' }),
      screen('12-17 14:50', 'askRecord', 'records'),
      error('12-17 14:49', 'flutter_error', 'records', RANGE),
      screen('12-17 14:48', 'records', 'playerDetail'),
      screen('12-17 14:48', 'playerDetail', 'records'),
      error('12-17 14:47', 'flutter_error', 'records', RANGE),
      screen('12-17 14:46', 'records', 'home'),
      action('12-17 14:45', 'favorite_team_set', { teamCode: 'LG' }),
      screen('12-17 14:45', 'home', null),
      start('12-17 14:45'),
    ]),
    run('2.3.0', [
      action('12-16 19:03', 'attendance_check', { gameId: '20261003LGOB0', source: 'summary' }),
      screen('12-16 19:02', 'gameSummary', 'home'),
      screen('12-16 19:02', 'home', null),
      start('12-16 19:02'),
    ]),
    run('2.3.0', [
      screen('12-15 21:14', 'playerMovements', 'home'),
      action('12-15 21:13', 'home_card_tap', { card: 'stove_league' }),
      action('12-15 21:12', 'entry_notice_confirm', { noticeId: 3, noticeType: 'etc' }),
      action('12-15 21:12', 'entry_notice_shown', { noticeId: 3, noticeType: 'etc' }),
      screen('12-15 21:12', 'home', null),
      start('12-15 21:12'),
    ]),
  ],
  [MOCK_IDS.testDevice]: [
    run('2.3.0', [
      ...testDeviceBurst(),
      screen('12-15 23:43', 'records', 'home'),
      screen('12-15 23:42', 'home', 'playerMovements'),
      error('12-15 23:41', 'api_error', 'playerMovements', 'HTTP 504', {
        statusCode: 504,
        path: '/player-movements',
      }),
      screen('12-15 23:41', 'playerMovements', 'home'),
      action('12-15 23:41', 'home_card_tap', { card: 'stove_league' }),
      screen('12-15 23:40', 'home', null),
      start('12-15 23:40'),
    ]),
    run('2.3.0', [
      screen('12-15 23:35', 'standings', 'home'),
      action('12-15 23:34', 'favorite_team_set', { teamCode: 'OB' }),
      screen('12-15 23:34', 'home', 'teamDetail'),
      screen('12-15 23:33', 'teamDetail', 'home'),
      screen('12-15 23:32', 'home', null),
      start('12-15 23:32'),
    ]),
  ],
  // 며칠 켜 둔 실행, 이름표에 없는 이름, 긴 내용. 90일 경계에 걸려 시작 기록이 없다.
  [MOCK_IDS.longRun]: [
    run('2.2.0', [
      error('12-15 22:15', 'uncaught_error', null, DIO.slice(0, 200)),
      screen('12-15 22:15', 'gameSummary', 'myAttendance'),
      action('12-15 22:14', 'attendance_uncheck', {
        gameId: '20260927HHSS0-doubleheader-2',
        source: 'my_attendance_list_swipe',
      }),
      screen('12-15 22:14', 'myAttendance', 'home'),
      screen('12-14 23:50', 'home', 'seasonArchive'),
      screen('12-14 23:48', 'seasonArchive', 'home'),
      action('12-14 23:48', 'share_tap', { target: 'kakao' }),
      error(
        '12-14 08:31',
        'platform_error',
        'home',
        'PlatformException(channel-error, Unable to establish connection on channel., null, null)',
      ),
      screen('12-14 08:30', 'home', 'teamDetail'),
      screen('12-13 22:41', 'teamDetail', 'standings'),
      screen('12-13 22:40', 'standings', 'home'),
      action('12-13 22:40', 'favorite_team_set', { teamCode: 'HH' }),
    ]),
  ],
};

/** 따로 적지 않은 설치는 마지막 사용 시각에 짧은 실행 하나를 둔다. 오류를 낸 설치는 그 오류를 넣는다. */
const EXTRA_ERRORS: Record<string, Draft> = {
  [fakeId(12)]: error('12-18 11:52', 'api_error', 'gameSummary', 'connectionTimeout', {
    path: '/games/summary',
  }),
  [fakeId(18)]: error('12-17 08:05', 'api_error', 'home', 'connectionError', { path: '/games' }),
  [fakeId(22)]: { ...HTTP504('home', '/games'), at: '12-16 00:06' },
  [fakeId(23)]: { ...HTTP504('home', '/games'), at: '12-15 23:58' },
};

function defaultHistory(i: MockInstall): ReturnType<typeof run>[] {
  const last = dayjs.tz(`2026-${i.last}`, KST);
  const t = (min: number) => last.subtract(min, 'minute').format('MM-DD HH:mm');
  const err = EXTRA_ERRORS[i.installId];
  return [
    run(i.appVersion, [
      ...(err ? [{ ...err, at: t(0) }] : [screen(t(0), 'standings', 'home')]),
      screen(t(1), 'home', null),
      start(t(1)),
    ]),
  ];
}

/** 실행 묶음을 최신순 기록 목록으로. 같은 분 안의 기록은 적은 순서대로 초를 줄인다. */
function build(installId: string, runs: ReturnType<typeof run>[], seq: { n: number }) {
  const out: Omit<AppInstallEvent, 'id'>[] = [];
  runs.forEach((r, ri) => {
    const sessionId = fakeId(1000 + seq.n + ri);
    let prevMinute = '';
    let sec = 50;
    for (const d of r.drafts) {
      sec = d.at === prevMinute ? Math.max(0, sec - 8) : 50;
      prevMinute = d.at;
      out.push({
        occurredAt: at(d.at, sec),
        type: d.type,
        name: d.name ?? null,
        route: d.route ?? null,
        previousRoute: d.previousRoute ?? null,
        message: d.message ?? null,
        params: d.params ?? null,
        sessionId,
        appVersion: r.appVersion,
        platform: 'android',
        osVersion: MOCK_INSTALLS.find((m) => m.installId === installId)?.osVersion ?? null,
      });
    }
  });
  seq.n += runs.length;
  return out;
}

/** 설치별 기록(최신순). 기록 id는 오래된 것부터 커지게 매긴다. */
const EVENTS: Record<string, AppInstallEvent[]> = (() => {
  const seq = { n: 0 };
  const all: { installId: string; e: Omit<AppInstallEvent, 'id'> }[] = [];
  for (const i of MOCK_INSTALLS) {
    const runs = HISTORY[i.installId] ?? defaultHistory(i);
    build(i.installId, runs, seq).forEach((e) => all.push({ installId: i.installId, e }));
  }
  const sorted = all
    .map((x, idx) => ({ ...x, idx }))
    .sort((a, b) => a.e.occurredAt.localeCompare(b.e.occurredAt) || b.idx - a.idx);
  const map: Record<string, AppInstallEvent[]> = {};
  sorted.forEach((x, n) => {
    (map[x.installId] ??= []).unshift({ ...x.e, id: 70000 + n });
  });
  return map;
})();

// ---- 조회 ----

const inRange = (iso: string | null, from: string, to: string) =>
  iso !== null && iso >= from && iso < to;

interface ListFilter {
  from: string;
  to: string;
  appVersion?: string;
  platform?: string;
}

/** 기간 안에 쓴 설치. 기간이 90일보다 앞이면 날짜만 남은 설치가 섞인다. */
export function mockInstallList(f: ListFilter): AppInstall[] {
  const old = dayjs(f.from).isBefore(NOW.subtract(90, 'day')) ? DATE_ONLY : [];
  return [...MOCK_INSTALLS.filter((i) => inRange(i.lastUsedAt, f.from, f.to)), ...old]
    .filter((i) => !f.appVersion || i.appVersion === f.appVersion)
    .filter((i) => !f.platform || i.platform === f.platform)
    .map((i): AppInstall => ({
      installId: i.installId,
      firstSeenDate: i.firstSeenDate,
      lastUsedAt: i.lastUsedAt,
      lastUsedDate: i.lastUsedDate,
      activeDays: i.activeDays,
      appVersion: i.appVersion,
      platform: i.platform,
      osVersion: i.osVersion,
    }));
}

export function mockInstallSummary(installId: string): AppInstallSummary | null {
  const i = [...MOCK_INSTALLS, ...DATE_ONLY].find((m) => m.installId === installId);
  if (!i) return null;
  const events = EVENTS[installId] ?? [];
  return {
    installId,
    firstSeenDate: i.firstSeenDate,
    lastUsedAt: i.lastUsedAt,
    lastUsedDate: i.lastUsedDate,
    appVersion: i.appVersion,
    platform: i.platform,
    osVersion: i.osVersion,
    activeDays: i.totalDays,
    sessionCount: new Set(events.map((e) => e.sessionId)).size,
    errorCount: events.filter((e) => e.type === 'error').length,
  };
}

/** 서버(KAN-134)와 같은 규칙: before/after/around 중 하나, 결과는 항상 최신순. */
export function mockInstallEvents(
  installId: string,
  q: { limit: number; before?: number; after?: number; around?: number },
): AppInstallEvents {
  const all = EVENTS[installId] ?? [];
  const { limit } = q;
  const page = (s: number, e: number, anchorId: number | null = null): AppInstallEvents => ({
    installId,
    items: all.slice(s, e),
    hasNewer: s > 0,
    hasOlder: e < all.length,
    anchorId,
  });
  const none = (hasNewer: boolean): AppInstallEvents => ({
    installId,
    items: [],
    hasOlder: false,
    hasNewer,
    anchorId: null,
  });
  if (q.before !== undefined) {
    const i = all.findIndex((e) => e.id === q.before);
    return i < 0 ? none(true) : page(i + 1, i + 1 + limit);
  }
  if (q.after !== undefined) {
    const i = all.findIndex((e) => e.id === q.after);
    if (i < 0) return none(false);
    const s = Math.max(0, i - limit);
    return page(s, i);
  }
  if (q.around !== undefined) {
    const i = all.findIndex((e) => e.id === q.around);
    if (i < 0) return page(0, limit, null);
    if (i < limit) return page(0, limit, q.around);
    return page(i - 10, i - 10 + limit, q.around);
  }
  return page(0, limit);
}

/** 오류 탭의 오류 목록. 기록과 같은 데이터에서 만든다. */
export function mockErrors(): AppError[] {
  return Object.entries(EVENTS)
    .flatMap(([installId, events]) =>
      events
        .filter((e) => e.type === 'error')
        .map((e): AppError => ({
          id: e.id,
          occurredAt: e.occurredAt,
          name: e.name ?? '-',
          route: e.route,
          appVersion: e.appVersion,
          platform: e.platform,
          osVersion: e.osVersion,
          message: e.message,
          params: e.params,
          installId,
        })),
    )
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt) || b.id - a.id);
}

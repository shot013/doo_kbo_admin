import './ask/mock';
import { registerMocks, type MockQuery } from '../../shared/api/mockRegistry';
import { buckets, mockRange, paginate, wave } from '../../shared/api/mockUtils';
import { ApiError } from '../../shared/api/client';
import { isNewInstall } from './history';
import { mockErrors, mockInstallEvents, mockInstallList, mockInstallSummary } from './mockInstalls';
import type {
  ActionStat,
  ActionTimeseries,
  AppActions,
  AppErrorSummary,
  AppMeta,
  AppScreens,
  AppStarts,
  ScreenReferrers,
  ScreenStat,
} from './types';

// 앱 버전이나 플랫폼으로 거르면 숫자를 줄여 필터가 동작하는 것처럼 보인다.
const scaleOf = (q: MockQuery) => (q.appVersion ? 0.6 : 1) * (q.platform ? 0.9 : 1);
const scaled = (n: number, q: MockQuery) => Math.round(n * scaleOf(q));

const SCREENS: ScreenStat[] = (
  [
    ['home', 8410],
    ['gameSummary', 4122],
    ['records', 2380],
    ['myAttendance', 1045],
    ['standings', 690],
    ['askRecord', 318],
    ['teamDetail', 212],
  ] as const
).map(([name, viewCount]) => ({ name, viewCount }));

const ACTIONS: ActionStat[] = (
  [
    ['attendance_check', 412],
    ['ask_submit', 96],
    ['ask_answered', 88],
    ['favorite_team_set', 64],
    ['attendance_uncheck', 51],
    ['ask_feedback', 14],
    ['favorite_team_clear', 9],
    ['ask_failed', 8],
  ] as const
).map(([name, count]) => ({ name, count }));

/** 기간과 앱 버전·플랫폼 필터. 사용자 목록, 사용자 수, 오류가 같은 예시 데이터에서 나와 숫자가 서로 맞는다. */
const listFilter = (q: MockQuery) => ({
  from: String(q.from ?? ''),
  to: String(q.to ?? ''),
  appVersion: q.appVersion === undefined ? undefined : String(q.appVersion),
  platform: q.platform === undefined ? undefined : String(q.platform),
});

function errorsIn(q: MockQuery) {
  const f = listFilter(q);
  return mockErrors()
    .filter((e) => e.occurredAt >= f.from && e.occurredAt < f.to)
    .filter((e) => !f.appVersion || e.appVersion === f.appVersion)
    .filter((e) => !f.platform || e.platform === f.platform);
}

/** 이름별 건수(많은 순). */
function countBy<T>(rows: T[], keyOf: (r: T) => string) {
  const m = new Map<string, number>();
  rows.forEach((r) => m.set(keyOf(r), (m.get(keyOf(r)) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

registerMocks({
  '/admin/app/meta': (): AppMeta => ({
    collectionStartedAt: '2026-11-30T00:00:00.000Z',
    appVersions: ['2.3.1', '2.3.0', '2.2.0', '2.0.2'],
    platforms: ['android'],
  }),
  '/admin/app/starts': (q): AppStarts => {
    const { from, to, interval } = mockRange(q);
    const hourly = interval === 'hour';
    const users = mockInstallList(listFilter(q));
    return {
      from,
      to,
      interval,
      totals: {
        startCount: users.length * 6,
        userCount: users.length,
        newInstallCount: users.filter((u) => isNewInstall(u.firstSeenDate, from)).length,
        avgDailyUserCount: Math.round(users.length * 3.9) / 10,
      },
      items: buckets(q).map((time, i) => ({
        time,
        startCount: scaled(wave(i, hourly ? 3 : 30, hourly ? 2 : 9), q),
        userCount: scaled(wave(i, hourly ? 2 : 14, hourly ? 1 : 4), q),
        newInstallCount: scaled(wave(i + 1, hourly ? 0 : 1, hourly ? 0 : 1), q),
      })),
      versions: countBy(users, (u) => u.appVersion).map(([appVersion, userCount]) => ({
        appVersion,
        userCount,
      })),
      osVersions: countBy(users, (u) => u.osVersion ?? '').map(([osVersion, userCount]) => ({
        platform: 'android',
        osVersion,
        userCount,
      })),
    };
  },
  '/admin/app/screens': (q): AppScreens => ({
    from: String(q.from ?? ''),
    to: String(q.to ?? ''),
    items: SCREENS.map((s) => ({ ...s, viewCount: scaled(s.viewCount, q) })),
  }),
  '/admin/app/screens/referrers': (q): ScreenReferrers => ({
    name: String(q.name ?? ''),
    items:
      q.name === 'home'
        ? [{ previousRoute: null, count: scaled(5200, q) }]
        : [
            { previousRoute: 'home', count: scaled(2930, q) },
            { previousRoute: 'myAttendance', count: scaled(740, q) },
            { previousRoute: 'games', count: scaled(452, q) },
          ],
  }),
  '/admin/app/actions': (q): AppActions => ({
    from: String(q.from ?? ''),
    to: String(q.to ?? ''),
    items: ACTIONS.map((a) => ({ ...a, count: scaled(a.count, q) })),
  }),
  '/admin/app/actions/timeseries': (q): ActionTimeseries => {
    const { interval } = mockRange(q);
    const names = q.names ? String(q.names).split(',') : ACTIONS.slice(0, 5).map((a) => a.name);
    const div = interval === 'hour' ? 7 * 24 : 7;
    return {
      interval,
      items: buckets(q).flatMap((time, i) =>
        names.map((name) => {
          const base = (ACTIONS.find((a) => a.name === name)?.count ?? 100) / div;
          return { time, name, count: scaled(wave(i, base, base * 0.2), q) };
        }),
      ),
    };
  },
  '/admin/app/errors/summary': (q): AppErrorSummary => {
    const errors = errorsIn(q);
    return {
      from: String(q.from ?? ''),
      to: String(q.to ?? ''),
      totals: {
        errorCount: errors.length,
        userCount: new Set(errors.map((e) => e.installId)).size,
      },
      byType: countBy(errors, (e) => e.name).map(([name, count]) => ({ name, count })),
      byScreen: countBy(errors, (e) => e.route ?? '').map(([route, count]) => ({
        route: route || null,
        count,
      })),
      byVersion: countBy(errors, (e) => e.appVersion).map(([appVersion, count]) => ({
        appVersion,
        count,
      })),
    };
  },
  '/admin/app/errors': (q) => {
    const errors = errorsIn(q);
    return paginate(q.name ? errors.filter((e) => e.name === q.name) : errors, q);
  },
  '/admin/app/installs': (q) => paginate(mockInstallList(listFilter(q)), q),
  '/admin/app/installs/:installId': (_q, _b, p) => {
    const summary = mockInstallSummary(p.installId);
    if (!summary) throw new ApiError(404, '이 사용자의 기록을 찾지 못했어요.');
    return summary;
  },
  '/admin/app/installs/:installId/events': (q, _b, p) =>
    mockInstallEvents(p.installId, {
      limit: Number(q.limit ?? 100),
      before: q.before === undefined ? undefined : Number(q.before),
      after: q.after === undefined ? undefined : Number(q.after),
      around: q.around === undefined ? undefined : Number(q.around),
    }),
});

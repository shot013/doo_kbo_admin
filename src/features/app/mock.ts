import { registerMocks, type MockQuery } from '../../shared/api/mockRegistry';
import { buckets, minutesAgo, mockRange, paginate, wave } from '../../shared/api/mockUtils';
import type {
  ActionStat,
  ActionTimeseries,
  AppActions,
  AppError,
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
    ['settings', 212],
  ] as const
).map(([name, viewCount]) => ({ name, viewCount }));

const ACTIONS: ActionStat[] = (
  [
    ['bottom_tab_select', 12840],
    ['game_card_select', 4010],
    ['game_summary_tab_change', 3302],
    ['record_category_change', 1950],
    ['attendance_check', 412],
    ['my_team_change', 37],
  ] as const
).map(([name, count]) => ({ name, count }));

const ERRORS: AppError[] = (
  [
    [41, 'API_TIMEOUT', 'gameSummary', '2.0.1', '14', 'GET /games/:id/summary 15초 초과'],
    [162, 'UNHANDLED', 'records', '2.0.1', '13', 'RangeError: index out of range'],
    [1037, 'API_5XX', 'home', '2.0.1', '14', 'GET /games 502'],
    [1400, 'API_TIMEOUT', 'gameSummary', '2.0.1', '13', 'GET /games/:id/summary 15초 초과'],
    [2600, 'API_NETWORK', 'home', '2.0.1', '12', 'SocketException: Failed host lookup'],
  ] as const
).map(([min, name, route, appVersion, osVersion, message], i) => ({
  id: 500 - i,
  occurredAt: minutesAgo(min),
  name,
  route,
  appVersion,
  platform: 'android',
  osVersion,
  message,
  params: { message },
}));

registerMocks({
  '/admin/app/meta': (): AppMeta => ({
    collectionStartedAt: '2026-12-08T00:00:00.000Z',
    appVersions: ['2.0.1'],
    platforms: ['android'],
  }),
  '/admin/app/starts': (q): AppStarts => {
    const { from, to, interval } = mockRange(q);
    const hourly = interval === 'hour';
    return {
      from,
      to,
      interval,
      totals: {
        startCount: scaled(5920, q),
        userCount: scaled(612, q),
        newInstallCount: scaled(143, q),
        avgDailyUserCount: scaled(287, q),
      },
      items: buckets(q).map((time, i) => ({
        time,
        startCount: scaled(wave(i, hourly ? 40 : 820, hourly ? 25 : 160), q),
        userCount: scaled(wave(i, hourly ? 14 : 275, hourly ? 9 : 40), q),
        newInstallCount: scaled(wave(i + 1, hourly ? 1 : 20, hourly ? 1 : 8), q),
      })),
      versions: [{ appVersion: '2.0.1', userCount: scaled(612, q) }],
      osVersions: [
        { platform: 'android', osVersion: '14', userCount: scaled(294, q) },
        { platform: 'android', osVersion: '13', userCount: scaled(214, q) },
        { platform: 'android', osVersion: '12', userCount: scaled(64, q) },
        { platform: 'android', osVersion: '11', userCount: scaled(40, q) },
      ],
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
  '/admin/app/errors/summary': (q): AppErrorSummary => ({
    from: String(q.from ?? ''),
    to: String(q.to ?? ''),
    totals: { errorCount: scaled(184, q), userCount: scaled(52, q) },
    byType: [
      { name: 'API_TIMEOUT', count: scaled(96, q) },
      { name: 'API_5XX', count: scaled(41, q) },
      { name: 'API_NETWORK', count: scaled(30, q) },
      { name: 'UNHANDLED', count: scaled(17, q) },
    ],
    byScreen: [
      { route: 'gameSummary', count: scaled(102, q) },
      { route: 'home', count: scaled(58, q) },
      { route: 'records', count: scaled(24, q) },
    ],
    byVersion: [{ appVersion: '2.0.1', count: scaled(184, q) }],
  }),
  '/admin/app/errors': (q) =>
    paginate(q.name ? ERRORS.filter((e) => e.name === q.name) : ERRORS, q),
});

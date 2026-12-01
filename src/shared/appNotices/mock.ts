import dayjs from 'dayjs';
import { type MockQuery, registerMocks } from '../api/mockRegistry';
import { paginate } from '../api/mockUtils';
import type { AppNotice, AppNoticesResponse } from './types';

// 예시 데이터: 예상도(프로젝트 파일 figma-sample/entry-notice-workflow/05)와 같은 다섯 줄을 지금 기준 시각으로 만든다.
// 등록·수정·삭제(features/appNotices/mock.ts)가 같은 목록을 고친다. 새로고침하면 처음으로 돌아간다.

type Seed = Omit<AppNotice, 'status' | 'createdAt' | 'updatedAt'> & { updatedAgoMin: number };

const at = (hours: number) => dayjs().add(hours, 'hour').startOf('hour').toISOString();

const SEEDS: Seed[] = [
  {
    id: 1,
    type: 'maintenance',
    title: '서버 점검 안내',
    message: '더 안정적인 서비스를 위해 점검하고 있어요.\n점검이 끝난 뒤 다시 이용해 주세요.',
    enabled: true,
    startsAt: at(-1),
    endsAt: at(3),
    minVersion: null,
    updatedAgoMin: 90,
  },
  {
    id: 2,
    type: 'force_update',
    title: '업데이트가 필요해요',
    message: '새 버전에서만 앱을 이용할 수 있어요.\n스토어에서 업데이트한 뒤 다시 열어 주세요.',
    enabled: true,
    startsAt: null,
    endsAt: null,
    minVersion: '2.1.0',
    updatedAgoMin: 60 * 26,
  },
  {
    id: 3,
    type: 'etc',
    title: '시즌 데이터 정리 안내',
    message: '시즌 기록을 정리하고 있어요.\n잠시 뒤 다시 이용해 주세요.',
    enabled: true,
    startsAt: at(24 * 8),
    endsAt: at(24 * 8 + 6),
    minVersion: null,
    updatedAgoMin: 80,
  },
  {
    id: 4,
    type: 'etc',
    title: '서비스 이용 안내',
    message: '기록 데이터를 바로잡고 있어요.\n잠시 뒤 다시 이용해 주세요.',
    enabled: false,
    startsAt: null,
    endsAt: null,
    minVersion: null,
    updatedAgoMin: 60 * 45,
  },
  {
    id: 5,
    type: 'maintenance',
    title: '서버 점검 안내',
    message: '더 안정적인 서비스를 위해 점검하고 있어요.\n점검이 끝난 뒤 다시 이용해 주세요.',
    enabled: true,
    startsAt: at(-24 * 4),
    endsAt: at(-24 * 4 + 2),
    minVersion: null,
    updatedAgoMin: 60 * 24 * 5,
  },
];

/** 서버와 같은 순서로 상태를 정한다: ended > off > scheduled > active. */
export function mockStatus(n: Pick<AppNotice, 'enabled' | 'startsAt' | 'endsAt'>, now = dayjs()) {
  if (n.endsAt && !now.isBefore(n.endsAt)) return 'ended' as const;
  if (!n.enabled) return 'off' as const;
  if (n.startsAt && now.isBefore(n.startsAt)) return 'scheduled' as const;
  return 'active' as const;
}

export const mockNoticeStore: { items: AppNotice[]; nextId: number } = {
  items: SEEDS.map(({ updatedAgoMin, ...s }) => {
    const updatedAt = dayjs().subtract(updatedAgoMin, 'minute').toISOString();
    return { ...s, status: mockStatus(s), createdAt: updatedAt, updatedAt };
  }),
  nextId: SEEDS.length + 1,
};

export function listMockNotices(q: MockQuery): AppNoticesResponse {
  const items = mockNoticeStore.items
    .map((n) => ({ ...n, status: mockStatus(n) }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return { serverTime: dayjs().toISOString(), ...paginate(items, q) };
}

/** 등록·수정 본문을 기존 공지에 합친다. 강제 업데이트가 아니면 최소 버전은 null(서버와 같음). */
export function applyMockInput(base: AppNotice, body: unknown): AppNotice {
  const merged = { ...base, ...(body as Partial<AppNotice>) };
  const n: AppNotice = {
    ...merged,
    title: merged.title.trim(),
    message: merged.message.trim(),
    minVersion: merged.type === 'force_update' ? merged.minVersion : null,
    updatedAt: dayjs().toISOString(),
  };
  return { ...n, status: mockStatus(n) };
}

// 등록(POST)도 같은 경로라 본문이 있으면 등록으로 본다. 수정·삭제는 features/appNotices/mock.ts.
registerMocks({
  '/admin/app-notices': (q, body) => {
    if (body === undefined) return listMockNotices(q);
    const now = dayjs().toISOString();
    const empty: AppNotice = {
      id: mockNoticeStore.nextId,
      type: 'etc',
      title: '',
      message: '',
      enabled: false,
      startsAt: null,
      endsAt: null,
      minVersion: null,
      status: 'off',
      createdAt: now,
      updatedAt: now,
    };
    const created = applyMockInput(empty, body);
    mockNoticeStore.nextId += 1;
    mockNoticeStore.items.push(created);
    return created;
  },
});

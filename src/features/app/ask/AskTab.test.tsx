import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../shared/api/client';
import { registerMocks } from '../../../shared/api/mockRegistry';
import { PeriodProvider } from '../../../shared/period/PeriodContext';
import { AskTab } from './AskTab';
import type { AskGrade, AskQuestion, AskQuestionDetail } from './types';

const BASE = '/admin/ask-record';
// 클라우드 컨테이너에서는 Ant Design 렌더링이 느려 기본 5초를 넘길 때가 있다.
const SLOW = { timeout: 30_000 };
// 역할로 찾을 때마다 화면 전체의 스타일을 계산하지 않게 해 시간을 줄인다.
configure({ asyncUtilTimeout: 10_000, defaultHidden: true });

let rows: AskQuestion[];
let posts: { id: string; grade: AskGrade }[];

const row = (n: number, over: Partial<AskQuestion> = {}): AskQuestion => ({
  id: `q${n}`,
  askedAt: '2026-12-29T12:00:00.000Z',
  question: `지어낸 질문 ${n}`,
  status: 'OUT_OF_SCOPE',
  suggestion: false,
  rating: null,
  gradable: true,
  grade: null,
  ...over,
});
const ungraded = (q: AskQuestion) => q.gradable && q.grade === null;
const detailOf = (q: AskQuestion): AskQuestionDetail => ({
  ...q,
  basis: null,
  model: 'm1',
  answer: null,
  sql: null,
  rowCountThen: null,
  table: null,
});
const save = (id: string, grade: AskGrade) => {
  posts.push({ id, grade });
  rows = rows.map((q) => (q.id === id ? { ...q, grade } : q));
  return { id, grade };
};

beforeEach(() => {
  vi.stubEnv('VITE_USE_MOCK', 'true');
  posts = [];
  rows = [row(1), row(2), row(3, { grade: 'WRONG' })];
  registerMocks({
    [`${BASE}/questions`]: (q) => ({
      data: rows,
      total: rows.length,
      page: Number(q.page),
      limit: 20,
      totalPages: 1,
      counts: { all: rows.length, ungraded: rows.filter(ungraded).length, wrong: 1 },
    }),
    [`${BASE}/questions/next`]: (q) => {
      const at = rows.findIndex((x) => x.id === q.after);
      return { item: [...rows.slice(at + 1), ...rows.slice(0, at)].find(ungraded) ?? null };
    },
    [`${BASE}/questions/:id`]: (_q, _b, p) => detailOf(rows.find((x) => x.id === p.id)!),
    [`${BASE}/questions/:id/grade`]: (_q, b, p) => save(p.id, (b as { grade: AskGrade }).grade),
    [`${BASE}/summary`]: () => ({
      totals: {
        questions: 3,
        typed: 3,
        suggestions: 0,
        errors: 0,
        gradable: 3,
        correct: 0,
        wrong: 0,
        unsure: 0,
      },
      models: [],
    }),
  });
});
afterEach(() => vi.unstubAllEnvs());

function renderTab() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <PeriodProvider>
        <AskTab />
      </PeriodProvider>
    </QueryClientProvider>,
  );
  return userEvent.setup({ pointerEventsCheck: 0 });
}
const button = (name: string | RegExp) =>
  within(screen.getByRole('dialog')).getByRole('button', { name });
const openQuestion = async (user: ReturnType<typeof userEvent.setup>, n: number) => {
  await user.click(await screen.findByRole('button', { name: `지어낸 질문 ${n}` }));
  await screen.findByRole('dialog');
};
const ready = (name = /맞음/) => waitFor(() => expect(button(name)).toBeEnabled());
const heading = (n: number) =>
  within(screen.getByRole('dialog')).findByRole('heading', { name: `지어낸 질문 ${n}` });

describe('AI 질문 채점', () => {
  it('두 번 눌러도 한 질문만 채점하고 다음 질문으로 넘어간다', SLOW, async () => {
    const user = renderTab();
    await openQuestion(user, 1);
    await ready();
    await user.dblClick(button(/맞음/));
    await heading(2);
    expect(posts).toEqual([{ id: 'q1', grade: 'CORRECT' }]);
    expect(screen.getByText('앞 질문을 "맞음"으로 저장했어요.')).toBeInTheDocument();
  });

  it('마지막 질문을 채점하면 창을 닫고 모두 끝났다고 알린다', SLOW, async () => {
    rows = [row(1), row(3, { grade: 'WRONG' })];
    const user = renderTab();
    await openQuestion(user, 1);
    await ready();
    await user.click(button(/모르겠음/));
    expect(await screen.findByText('이 기간의 질문을 모두 채점했어요.')).toBeInTheDocument();
    expect(posts).toEqual([{ id: 'q1', grade: 'UNSURE' }]);
  });

  it('이미 채점한 질문을 고치면 그 질문에 머문다', SLOW, async () => {
    const user = renderTab();
    await openQuestion(user, 3);
    await ready();
    await user.click(button(/맞음/));
    await waitFor(() => expect(button(/맞음/)).toHaveAttribute('aria-pressed', 'true'));
    expect(await heading(3)).toBeInTheDocument();
  });

  it('저장하지 못하면 넘어가지 않고 알린다', SLOW, async () => {
    registerMocks({
      [`${BASE}/questions/:id/grade`]: () => {
        throw new ApiError(500, '서버 오류');
      },
    });
    const user = renderTab();
    await openQuestion(user, 1);
    await ready();
    await user.click(button(/틀림/));
    expect(
      await screen.findByText('채점을 저장하지 못했어요. 다시 눌러 주세요.'),
    ).toBeInTheDocument();
    expect(await heading(1)).toBeInTheDocument();
    await ready();
  });

  it('저장하는 동안 창을 닫으면 다시 열지 않는다', SLOW, async () => {
    const user = renderTab();
    await openQuestion(user, 1);
    await ready();
    await user.click(button(/맞음/));
    await user.click(button('Close'));
    await waitFor(() => expect(posts).toHaveLength(1));
    // 다음 질문을 찾는 요청까지 끝날 시간을 준다.
    await new Promise((r) => setTimeout(r, 600));
    expect(screen.queryByText(/앞 질문을/)).not.toBeInTheDocument();
    expect(screen.queryByText('이 기간의 질문을 모두 채점했어요.')).not.toBeInTheDocument();
  });

  it('지워진 질문과 불러오기 실패를 구분하고 둘 다 채점을 막는다', SLOW, async () => {
    let status = 404;
    registerMocks({
      [`${BASE}/questions/:id`]: () => {
        throw new ApiError(status, '실패');
      },
    });
    const user = renderTab();
    await openQuestion(user, 1);
    expect(await screen.findByText('90일이 지나 지워진 질문이에요.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /맞음/ })).not.toBeInTheDocument();
    status = 500;
    await user.click(await screen.findByRole('button', { name: /다음 채점 전 질문/ }));
    expect(await screen.findByText('질문 내용을 불러오지 못했어요.')).toBeInTheDocument();
    expect(button(/맞음/)).toBeDisabled();
  });
});

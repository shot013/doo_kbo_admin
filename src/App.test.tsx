import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import './mocks';
import { tokenStorage } from './shared/auth/tokenStorage';

function renderAt(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => vi.stubEnv('VITE_USE_MOCK', 'true'));
afterEach(() => {
  vi.unstubAllEnvs();
  tokenStorage.clear();
});

describe('접근 제한', () => {
  it('로그인하지 않으면 지표 화면 대신 로그인 화면을 보인다', () => {
    renderAt('/server');
    expect(screen.getByRole('button', { name: '로그인' })).toBeInTheDocument();
    expect(screen.queryByText('API별 현황')).not.toBeInTheDocument();
  });

  // 클라우드 컨테이너에서는 Ant Design 렌더링이 느려 기본 5초를 넘길 때가 있다.
  it('틀린 계정은 안내 문구를, 맞으면 개요 화면을 보인다', { timeout: 20_000 }, async () => {
    const user = userEvent.setup();
    renderAt('/');
    await user.type(screen.getByLabelText('아이디'), 'wrong');
    await user.type(screen.getByLabelText('비밀번호'), 'pw');
    await user.click(screen.getByRole('button', { name: '로그인' }));
    expect(await screen.findByText('아이디 또는 비밀번호가 맞지 않아요.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('아이디'));
    await user.type(screen.getByLabelText('아이디'), 'test-admin');
    await user.clear(screen.getByLabelText('비밀번호'));
    await user.type(screen.getByLabelText('비밀번호'), 'test1234');
    await user.click(screen.getByRole('button', { name: '로그인' }));
    expect(await screen.findByText('최근 오류')).toBeInTheDocument();
    expect(tokenStorage.get()).toBe('mock-token');
  });
});

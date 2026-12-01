import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../../mocks';
import { PeriodProvider } from '../../shared/period/PeriodContext';
import AppNoticesPage from './AppNoticesPage';

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <PeriodProvider>
          <AppNoticesPage />
        </PeriodProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => vi.stubEnv('VITE_USE_MOCK', 'true'));
afterEach(() => vi.unstubAllEnvs());

describe('앱 공지 화면', () => {
  // 클라우드 컨테이너에서는 Ant Design 렌더링이 느려 기본 5초를 넘길 때가 있다.
  it('켤 때는 확인 창을 거치고, 끄는 것은 바로 된다', { timeout: 20_000 }, async () => {
    const user = userEvent.setup();
    renderPage();
    const row = (title: string) => screen.getAllByText(title)[0].closest('tr') as HTMLElement;

    await screen.findByText('서비스 이용 안내');
    expect(within(row('서비스 이용 안내')).getByText('꺼짐')).toBeInTheDocument();

    await user.click(screen.getByRole('switch', { name: '서비스 이용 안내 켜기' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('이 공지를 켤까요?')).toBeInTheDocument();
    expect(within(dialog).getByText('지금부터 끌 때까지')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: '켜기' }));
    expect(await within(row('서비스 이용 안내')).findByText('노출 중')).toBeInTheDocument();

    await user.click(screen.getByRole('switch', { name: '서비스 이용 안내 켜기' }));
    expect(await within(row('서비스 이용 안내')).findByText('꺼짐')).toBeInTheDocument();
  });
});

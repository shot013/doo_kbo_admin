import { Alert, Button, Typography } from 'antd';
import { Link } from 'react-router-dom';
import { useScrapeStatus } from './api';
import { alertTitle, isProblem, okDescription, problemReason, sourceLabel } from './labels';

/**
 * 멈춤·연속 실패 알림. 개요에서는 문제가 있을 때만(링크 포함), 스크래핑 화면에서는 정상이면 초록으로 보인다.
 * 불러오는 중이면 그리지 않는다. 실패하면 개요에서만 경고를 보인다(스크래핑 화면은 아래 카드가 오류를 보인다).
 */
export function ScrapeStatusAlert({ variant }: { variant: 'overview' | 'scrape' }) {
  const q = useScrapeStatus();
  if (q.isError && variant === 'overview')
    return (
      <Alert
        type="warning"
        showIcon
        message="스크래핑 수집 상태를 불러오지 못했어요."
        description={q.error.message}
        action={
          <Button size="small" onClick={() => void q.refetch()}>
            다시 시도
          </Button>
        }
      />
    );
  if (!q.data) return null;
  const problems = q.data.items.filter(isProblem);
  if (problems.length === 0) {
    if (variant === 'overview') return null;
    return (
      <Alert type="success" showIcon message={alertTitle(0)} description={okDescription(q.data)} />
    );
  }
  return (
    <Alert
      type="error"
      showIcon
      message={alertTitle(problems.length)}
      description={
        <>
          {problems.map((p) => (
            <div key={p.sourceName}>
              <Typography.Text strong>{sourceLabel(p.sourceName)}</Typography.Text> ·{' '}
              {problemReason(p)}
            </div>
          ))}
          {variant === 'overview' && <Link to="/scrape">스크래핑 화면에서 보기</Link>}
        </>
      }
    />
  );
}

import { Alert, Button, Typography } from 'antd';
import { Link } from 'react-router-dom';
import { STAGE_ENABLED } from '../layout/stages';
import { useAppNotices } from './api';
import { blockingNotice, typeInfo, untilText } from './labels';

/**
 * 지금 앱 진입을 막는 공지가 있으면 빨간 경고. 개요에서는 앱 공지로 가는 링크를 붙인다.
 * 불러오는 중이면 그리지 않는다. 실패하면 개요에서만 경고를 보인다(앱 공지 화면은 목록이 오류를 보인다).
 */
export function AppNoticeAlert({ variant }: { variant: 'overview' | 'notices' }) {
  const q = useAppNotices(STAGE_ENABLED.appNotices);
  if (!STAGE_ENABLED.appNotices) return null;
  if (q.isError && variant === 'overview')
    return (
      <Alert
        type="warning"
        showIcon
        message="앱 공지 상태를 불러오지 못했어요."
        description={q.error.message}
        action={
          <Button size="small" onClick={() => void q.refetch()}>
            다시 시도
          </Button>
        }
      />
    );
  const n = q.data ? blockingNotice(q.data.data) : null;
  if (!n) return null;
  return (
    <Alert
      type="error"
      showIcon
      message="지금 앱 진입을 막는 공지가 켜져 있어요"
      description={
        <>
          <div>
            <Typography.Text strong>{typeInfo(n.type).label}</Typography.Text> · {n.title} ·{' '}
            {untilText(n)}
          </div>
          <div>
            {n.type === 'force_update'
              ? `${n.minVersion ?? ''}보다 낮은 버전으로 앱을 여는 사용자는 이 팝업을 보고 앱을 쓸 수 없어요.`
              : '앱을 여는 사용자는 이 팝업을 보고 앱을 쓸 수 없어요.'}
          </div>
          {variant === 'overview' && <Link to="/notices">앱 공지에서 보기</Link>}
        </>
      }
    />
  );
}

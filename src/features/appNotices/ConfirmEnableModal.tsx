import { Alert, Descriptions, Modal, Typography } from 'antd';
import { periodText, targetText, typeInfo } from '../../shared/appNotices/labels';
import { confirmLead } from './form';
import type { AppNoticeInput } from './types';

export type ConfirmTarget = Pick<
  AppNoticeInput,
  'type' | 'title' | 'startsAt' | 'endsAt' | 'minVersion'
>;

/** 켜는 순간 사용자가 앱에 들어오지 못하므로 기간과 대상을 다시 보여 주고 확인받는다. */
export function ConfirmEnableModal({
  target,
  loading,
  error,
  onOk,
  onCancel,
}: {
  target: ConfirmTarget | null;
  loading: boolean;
  error: string | null;
  onOk: () => void;
  onCancel: () => void;
}) {
  const lead = target ? confirmLead(target) : null;
  return (
    <Modal
      open={target !== null}
      centered
      title="이 공지를 켤까요?"
      okText="켜기"
      cancelText="취소"
      okButtonProps={{ danger: true, loading }}
      onOk={onOk}
      onCancel={onCancel}
      width={460}
      destroyOnHidden
    >
      {target && lead && (
        <>
          <Typography.Paragraph>
            켜면 <Typography.Text strong>{lead.when}</Typography.Text> {lead.who} 이 팝업을 보고
            앱에 들어올 수 없어요.
          </Typography.Paragraph>
          <Descriptions
            column={1}
            size="small"
            bordered
            items={[
              { key: 't', label: '종류', children: typeInfo(target.type).label },
              { key: 'n', label: '제목', children: target.title },
              { key: 'p', label: '노출 기간', children: periodText(target) },
              { key: 'v', label: '대상 버전', children: targetText(target) },
            ]}
          />
          {target.type === 'force_update' && (
            <Typography.Paragraph type="warning" style={{ marginTop: 12, marginBottom: 0 }}>
              최소 버전을 스토어에 올라간 최신 버전보다 높게 넣으면 업데이트해도 들어올 수 없어요.
            </Typography.Paragraph>
          )}
          {error && <Alert type="error" showIcon message={error} style={{ marginTop: 12 }} />}
        </>
      )}
    </Modal>
  );
}

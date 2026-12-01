import { PlusOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Popconfirm, Space, Switch, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { AppNoticeAlert } from '../../shared/appNotices/AppNoticeAlert';
import { periodText, statusInfo, targetText, typeInfo } from '../../shared/appNotices/labels';
import { formatKst } from '../../shared/format/format';
import { QueryState } from '../../shared/layout/QueryState';
import { useAppNotices, useDeleteNotice, useSaveNotice } from './api';
import { ConfirmEnableModal, type ConfirmTarget } from './ConfirmEnableModal';
import { NoticeFormDrawer } from './NoticeFormDrawer';
import type { AppNotice, AppNoticeInput } from './types';

interface PendingSave {
  id?: number;
  input: Partial<AppNoticeInput>;
  target: ConfirmTarget;
  fromDrawer: boolean;
}

export default function AppNoticesPage() {
  const q = useAppNotices();
  const save = useSaveNotice();
  const remove = useDeleteNotice();
  const [drawer, setDrawer] = useState<{ open: boolean; notice?: AppNotice }>({ open: false });
  const [pending, setPending] = useState<PendingSave | null>(null);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const openDrawer = (notice?: AppNotice) => {
    setDrawerError(null);
    setDrawer({ open: true, notice });
  };
  const closeDrawer = () => setDrawer({ open: false });

  const submitForm = (input: AppNoticeInput) => {
    const id = drawer.notice?.id;
    if (input.enabled) {
      setConfirmError(null);
      setPending({ id, input, target: input, fromDrawer: true });
      return;
    }
    setDrawerError(null);
    save.mutate(
      { id, input },
      { onSuccess: closeDrawer, onError: (e) => setDrawerError(e.message) },
    );
  };

  const toggle = (n: AppNotice, on: boolean) => {
    setListError(null);
    if (on) {
      setConfirmError(null);
      setPending({ id: n.id, input: { enabled: true }, target: n, fromDrawer: false });
      return;
    }
    save.mutate(
      { id: n.id, input: { enabled: false } },
      { onError: (e) => setListError(e.message) },
    );
  };

  const confirm = () => {
    if (!pending) return;
    save.mutate(
      { id: pending.id, input: pending.input },
      {
        onSuccess: () => {
          if (pending.fromDrawer) closeDrawer();
          setPending(null);
        },
        onError: (e) => setConfirmError(e.message),
      },
    );
  };

  const busyId = save.isPending ? save.variables?.id : undefined;

  return (
    <>
      <AppNoticeAlert variant="notices" />
      {listError && (
        <Alert
          type="error"
          showIcon
          closable
          message={listError}
          onClose={() => setListError(null)}
        />
      )}
      <Card
        title="공지 목록"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>
            새 공지
          </Button>
        }
      >
        <Typography.Paragraph type="secondary" style={{ marginTop: -4 }}>
          켜져 있고 노출 기간 안인 공지가 앱을 열 때 떠요. 여러 개가 겹치면 점검, 강제 업데이트, 그
          외 순서로 하나만 떠요.
        </Typography.Paragraph>
        <QueryState
          query={q}
          isEmpty={(d) => d.data.length === 0}
          emptyText="등록된 공지가 없어요."
        >
          {(d) => (
            <Table<AppNotice>
              rowKey="id"
              pagination={{ pageSize: 20, hideOnSinglePage: true }}
              dataSource={d.data}
              scroll={{ x: 'max-content' }}
              columns={[
                {
                  title: '상태',
                  dataIndex: 'status',
                  width: 100,
                  render: (s: string) => (
                    <Tag color={statusInfo(s).color}>{statusInfo(s).label}</Tag>
                  ),
                },
                {
                  title: '종류',
                  dataIndex: 'type',
                  width: 130,
                  render: (t: string) => <Tag color={typeInfo(t).color}>{typeInfo(t).label}</Tag>,
                },
                { title: '제목', dataIndex: 'title' },
                { title: '노출 기간', key: 'period', width: 220, render: (_, n) => periodText(n) },
                { title: '대상 버전', key: 'target', width: 120, render: (_, n) => targetText(n) },
                {
                  title: '마지막 수정',
                  dataIndex: 'updatedAt',
                  width: 130,
                  render: (v: string) => formatKst(v),
                },
                {
                  title: '켜기',
                  dataIndex: 'enabled',
                  width: 80,
                  render: (v: boolean, n) => (
                    <Switch
                      checked={v}
                      loading={busyId === n.id}
                      aria-label={`${n.title} 켜기`}
                      onChange={(on) => toggle(n, on)}
                    />
                  ),
                },
                {
                  title: '',
                  key: 'actions',
                  width: 120,
                  render: (_, n) => (
                    <Space>
                      <Typography.Link onClick={() => openDrawer(n)}>수정</Typography.Link>
                      <Popconfirm
                        title="이 공지를 지울까요?"
                        description="지우면 되돌릴 수 없어요."
                        okText="삭제"
                        cancelText="취소"
                        okButtonProps={{ danger: true, loading: remove.isPending }}
                        onConfirm={() =>
                          remove.mutate(n.id, { onError: (e) => setListError(e.message) })
                        }
                      >
                        <Typography.Link type="danger">삭제</Typography.Link>
                      </Popconfirm>
                    </Space>
                  ),
                },
              ]}
            />
          )}
        </QueryState>
      </Card>
      <NoticeFormDrawer
        open={drawer.open}
        notice={drawer.notice}
        saving={save.isPending && !pending}
        error={drawerError}
        onSubmit={submitForm}
        onClose={closeDrawer}
      />
      <ConfirmEnableModal
        target={pending?.target ?? null}
        loading={save.isPending}
        error={confirmError}
        onOk={confirm}
        onCancel={() => setPending(null)}
      />
    </>
  );
}

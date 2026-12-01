import {
  Alert,
  Button,
  Col,
  DatePicker,
  Drawer,
  Form,
  Input,
  Radio,
  Row,
  Space,
  Switch,
  Typography,
} from 'antd';
import { useEffect } from 'react';
import { useAppVersions } from './api';
import {
  isAboveLatest,
  latestVersion,
  MESSAGE_MAX,
  previewPeriod,
  rangeError,
  TITLE_MAX,
  toFormValues,
  toInput,
  VERSION_PATTERN,
  type NoticeFormValues,
} from './form';
import { PhonePreview } from './PhonePreview';
import type { AppNotice, AppNoticeInput } from './types';

/** 등록과 수정 폼. 오른쪽에 앱에서 보일 모습을 미리 보여 준다. 저장 판단(켜면 확인 창)은 화면이 한다. */
export function NoticeFormDrawer({
  open,
  notice,
  saving,
  error,
  onSubmit,
  onClose,
}: {
  open: boolean;
  notice: AppNotice | undefined;
  saving: boolean;
  error: string | null;
  onSubmit: (input: AppNoticeInput) => void;
  onClose: () => void;
}) {
  const [form] = Form.useForm<NoticeFormValues>();
  const type = Form.useWatch('type', form) ?? 'maintenance';
  const title = Form.useWatch('title', form) ?? '';
  const message = Form.useWatch('message', form) ?? '';
  const range = Form.useWatch('range', form);
  const minVersion = Form.useWatch('minVersion', form);
  const versions = useAppVersions();
  const latest = versions.data ? latestVersion(versions.data.appVersions) : null;
  const isUpdate = type === 'force_update';

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(toFormValues(notice));
  }, [open, notice, form]);

  const submit = async () => {
    const values = await form.validateFields();
    onSubmit(toInput(values));
  };

  return (
    <Drawer
      open={open}
      width="min(780px, 100vw)"
      title={notice ? '공지 수정' : '새 공지'}
      onClose={onClose}
      destroyOnHidden
      extra={
        <Space>
          <Button onClick={onClose}>취소</Button>
          <Button type="primary" loading={saving} onClick={() => void submit().catch(() => {})}>
            저장
          </Button>
        </Space>
      }
    >
      {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
      <Row gutter={[24, 16]}>
        <Col flex="1 1 320px">
          <Form form={form} layout="vertical" initialValues={toFormValues(notice)}>
            <Form.Item name="type" label="종류">
              <Radio.Group
                optionType="button"
                buttonStyle="solid"
                options={[
                  { label: '점검', value: 'maintenance' },
                  { label: '강제 업데이트', value: 'force_update' },
                  { label: '그 외', value: 'etc' },
                ]}
              />
            </Form.Item>
            <Form.Item
              name="title"
              label="제목"
              rules={[{ required: true, whitespace: true, message: '제목을 넣어 주세요.' }]}
            >
              <Input maxLength={TITLE_MAX} showCount />
            </Form.Item>
            <Form.Item
              name="message"
              label="내용"
              rules={[{ required: true, whitespace: true, message: '내용을 넣어 주세요.' }]}
            >
              <Input.TextArea rows={4} maxLength={MESSAGE_MAX} showCount />
            </Form.Item>
            {isUpdate && (
              <Form.Item
                name="minVersion"
                label="최소 버전"
                rules={[
                  { required: true, message: '최소 버전을 넣어 주세요.' },
                  { pattern: VERSION_PATTERN, message: '2.1.0처럼 숫자 세 자리로 넣어 주세요.' },
                ]}
                extra={
                  <>
                    이 버전보다 낮은 앱에만 떠요. 이 버전 이상인 앱은 그대로 들어와요.
                    {latest && ` 지금 사용자 앱 중 가장 높은 버전은 ${latest}예요.`}
                  </>
                }
              >
                <Input placeholder="2.1.0" style={{ width: 160 }} />
              </Form.Item>
            )}
            {isUpdate && isAboveLatest(minVersion, latest) && (
              <Alert
                type="warning"
                showIcon
                style={{ marginBottom: 24 }}
                message={`최소 버전이 지금 사용자 앱 중 가장 높은 버전(${latest})보다 높아요. 스토어에 이 버전이 올라가 있지 않으면 업데이트해도 들어올 수 없어요.`}
              />
            )}
            <Form.Item
              name="range"
              label="노출 기간"
              rules={[
                {
                  validator: (_, v: NoticeFormValues['range']) => {
                    const err = rangeError(v);
                    return err ? Promise.reject(new Error(err)) : Promise.resolve();
                  },
                },
              ]}
              extra={
                isUpdate
                  ? '비워 두면 켜 둔 동안 계속 떠요.'
                  : '비워 두면 켜 둔 동안 계속 떠요. 점검 공지는 이 기간이 팝업에 "점검 시간"으로 보여요.'
              }
            >
              <DatePicker.RangePicker
                showTime={{ format: 'HH:mm' }}
                format="YYYY-MM-DD HH:mm"
                allowEmpty={[true, true]}
                style={{ width: '100%' }}
                placeholder={['시작 (비우면 바로)', '종료 (비우면 끌 때까지)']}
              />
            </Form.Item>
            <Form.Item
              name="enabled"
              label="켜기"
              valuePropName="checked"
              extra="켜서 저장하면 확인 창이 한 번 더 떠요."
            >
              <Switch />
            </Form.Item>
          </Form>
        </Col>
        <Col flex="none">
          <Typography.Text type="secondary">앱에서 이렇게 보여요</Typography.Text>
          <div style={{ padding: '14px 8px 8px' }}>
            <PhonePreview notice={{ type, title, message, period: previewPeriod(type, range) }} />
          </div>
        </Col>
      </Row>
    </Drawer>
  );
}

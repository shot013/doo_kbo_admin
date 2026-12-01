import {
  ApiOutlined,
  AppstoreOutlined,
  CloudDownloadOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  LogoutOutlined,
  NotificationOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { Button, DatePicker, Layout, Menu, Segmented, Space, Tag, Typography, theme } from 'antd';
import type { Dayjs } from 'dayjs';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { usePeriod } from '../period/PeriodContext';
import type { PeriodPreset } from '../period/period';
import { ScreenErrorBoundary } from './ScreenErrorBoundary';
import { STAGE_ENABLED } from './stages';

const { Sider, Header, Content } = Layout;

const NO_PERIOD = new Set(['/notices']);

const TITLES: Record<string, string> = {
  '/': '개요',
  '/server': '서버',
  '/scrape': '스크래핑',
  '/db': 'DB',
  '/app': '앱',
  '/notices': '앱 공지',
};

export default function AppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const { period, custom, setPreset, setCustom, refresh } = usePeriod();
  const { token } = theme.useToken();
  const soon = <Tag style={{ marginInlineStart: 8 }}>준비 중</Tag>;

  const items = [
    { key: '/', icon: <DashboardOutlined />, label: '개요' },
    { key: '/server', icon: <ApiOutlined />, label: '서버' },
    { key: '/scrape', icon: <CloudDownloadOutlined />, label: '스크래핑' },
    {
      key: '/db',
      icon: <DatabaseOutlined />,
      label: <>DB{!STAGE_ENABLED.db && soon}</>,
      disabled: !STAGE_ENABLED.db,
    },
    {
      key: '/app',
      icon: <AppstoreOutlined />,
      label: <>앱{!STAGE_ENABLED.app && soon}</>,
      disabled: !STAGE_ENABLED.app,
    },
    ...(STAGE_ENABLED.appNotices
      ? [{ key: '/notices', icon: <NotificationOutlined />, label: '앱 공지' }]
      : []),
  ];
  const selected = '/' + (pathname.split('/')[1] ?? '');
  // 앱 공지는 조회 기간과 무관하므로 기간 선택을 숨긴다.
  const showPeriod = !NO_PERIOD.has(selected);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth={0} width={208}>
        <div
          style={{
            color: token.colorTextLightSolid,
            fontWeight: 600,
            fontSize: 16,
            padding: '20px 24px',
          }}
        >
          두식 관리자
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selected]}
          items={items}
          onClick={(e) => void navigate(e.key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            padding: '12px 24px',
            height: 'auto',
            lineHeight: 'normal',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Typography.Title level={4} style={{ margin: 0 }}>
            {TITLES[selected] ?? ''}
          </Typography.Title>
          <Space wrap>
            {showPeriod && (
              <>
                <Segmented<PeriodPreset>
                  value={period.preset}
                  onChange={(v) => v !== 'custom' && setPreset(v)}
                  options={[
                    { label: '오늘', value: 'today' },
                    { label: '7일', value: '7d' },
                    { label: '30일', value: '30d' },
                    { label: '직접 선택', value: 'custom', disabled: true },
                  ]}
                />
                <DatePicker.RangePicker
                  id="period-range"
                  value={period.preset === 'custom' ? custom : null}
                  onChange={(r) => r?.[0] && r[1] && setCustom([r[0], r[1]] as [Dayjs, Dayjs])}
                  placeholder={['시작일', '종료일']}
                  allowClear={false}
                />
              </>
            )}
            <Button icon={<ReloadOutlined />} onClick={refresh}>
              새로고침
            </Button>
            <Button type="text" icon={<LogoutOutlined />} onClick={logout}>
              로그아웃
            </Button>
          </Space>
        </Header>
        <Content style={{ padding: 24, display: 'grid', gap: 16, alignContent: 'start' }}>
          <ScreenErrorBoundary key={selected}>
            <Outlet />
          </ScreenErrorBoundary>
        </Content>
      </Layout>
    </Layout>
  );
}

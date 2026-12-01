import {
  BarChartOutlined,
  DownloadOutlined,
  HomeOutlined,
  NotificationOutlined,
  TeamOutlined,
  ToolOutlined,
  TrophyOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { ReactNode } from 'react';
import { PHONE } from './phonePalette';
import type { AppNoticeType } from './types';

export interface PreviewNotice {
  type: AppNoticeType;
  title: string;
  message: string;
  /** 점검 시간. 점검이고 시작·종료가 모두 있을 때만 준다. */
  period?: string;
}

const ICONS: Record<AppNoticeType, { icon: ReactNode; color: string }> = {
  maintenance: { icon: <ToolOutlined />, color: PHONE.gold },
  force_update: { icon: <DownloadOutlined />, color: PHONE.accent },
  etc: { icon: <NotificationOutlined />, color: PHONE.textPrimary },
};

function Section({ title, height, text }: { title: string; height: number; text?: string }) {
  return (
    <div style={{ margin: '0 16px 16px' }}>
      <div style={{ fontSize: 16, fontWeight: 700, margin: '4px 4px 10px' }}>{title}</div>
      <div
        style={{
          background: PHONE.surface,
          borderRadius: 16,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: PHONE.textMuted,
          fontSize: 13,
        }}
      >
        {text}
      </div>
    </div>
  );
}

const TABS: [ReactNode, string][] = [
  [<HomeOutlined key="h" />, 'HOME'],
  [<TrophyOutlined key="t" />, '순위'],
  [<BarChartOutlined key="b" />, '기록'],
  [<TeamOutlined key="g" />, '팀'],
  [<UserOutlined key="u" />, '선수'],
];

/** 앱 홈 화면 뒤에 진입 차단 팝업이 뜬 모습. 실제 앱 팝업(KAN-102)과 같은 구성이다. */
export function PhonePreview({ notice, scale = 0.62 }: { notice: PreviewNotice; scale?: number }) {
  const w = 390;
  const h = 844;
  const icon = ICONS[notice.type] ?? ICONS.etc;
  return (
    <div style={{ width: w * scale, height: h * scale, flex: 'none' }} aria-label="앱 미리보기">
      <div
        style={{
          width: w,
          height: h,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          position: 'relative',
          background: PHONE.background,
          color: PHONE.textPrimary,
          borderRadius: 36,
          overflow: 'hidden',
          boxShadow: PHONE.frame,
        }}
      >
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              height: 100,
              paddingTop: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '44px 20px 0',
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700 }}>직관</div>
            <div
              style={{
                background: PHONE.gold,
                color: PHONE.onAccent,
                borderRadius: 999,
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              MY팀 두산
            </div>
          </div>
          <div style={{ flex: 1, paddingTop: 8 }}>
            <Section title="오늘의 경기" height={120} text="오늘은 경기가 없습니다" />
            <Section title="최근 경기 결과" height={150} />
            <Section title="나의 직관" height={96} />
            <Section title="역대 미스터 올스타" height={150} />
          </div>
          <div
            style={{
              height: 76,
              background: PHONE.surface,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              paddingBottom: 10,
            }}
          >
            {TABS.map(([tabIcon, label], i) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  fontSize: 11,
                  color: i === 0 ? PHONE.onAccent : PHONE.textMuted,
                  background: i === 0 ? PHONE.navActive : 'transparent',
                  borderRadius: 14,
                  padding: '6px 14px',
                  fontWeight: i === 0 ? 700 : 400,
                }}
              >
                <span style={{ fontSize: 20 }}>{tabIcon}</span>
                {label}
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: PHONE.dim,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 28,
          }}
        >
          <div
            style={{
              width: '100%',
              background: PHONE.surface,
              borderRadius: 20,
              padding: '28px 24px 20px',
              textAlign: 'center',
              boxShadow: PHONE.dialogShadow,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                background: PHONE.surfaceHigh,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
                fontSize: 28,
                color: icon.color,
              }}
            >
              {icon.icon}
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                lineHeight: 1.35,
                marginBottom: 10,
                wordBreak: 'keep-all',
              }}
            >
              {notice.title || '제목'}
            </div>
            <div
              style={{
                fontSize: 14,
                lineHeight: 1.6,
                color: PHONE.textSoft,
                whiteSpace: 'pre-line',
                wordBreak: 'keep-all',
              }}
            >
              {notice.message || '내용'}
            </div>
            {notice.period && (
              <div
                style={{
                  marginTop: 16,
                  background: PHONE.surfaceHigh,
                  borderRadius: 12,
                  padding: '10px 12px',
                  fontSize: 13,
                }}
              >
                <div style={{ color: PHONE.textMuted, fontSize: 12, marginBottom: 2 }}>
                  점검 시간
                </div>
                <div style={{ fontWeight: 600 }}>{notice.period}</div>
              </div>
            )}
            <div
              style={{
                marginTop: 22,
                height: 48,
                borderRadius: 12,
                background: PHONE.accent,
                color: PHONE.onAccent,
                fontSize: 16,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              확인
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

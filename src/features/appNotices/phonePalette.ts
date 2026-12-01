// 미리보기 폰은 관리자 웹이 아니라 앱 화면을 흉내 내므로 Ant Design 토큰 대신 앱의 색을 쓴다.
// background~navActive는 doo_kbo_app lib/core/theme/app_colors.dart의 AppColors와 같고, textSoft·dim·frame·shadow는 예상도 생성기의
// 그리기용 값이다. 앱 색이 바뀌면 함께 고친다. 관리자 화면 자체의 색은 여기 두지 않고 theme.useToken()을 쓴다.
export const PHONE = {
  background: '#0C1E38',
  surface: '#1B2C4D',
  surfaceHigh: '#24365E',
  textPrimary: '#FFFFFF',
  textSoft: 'rgba(255,255,255,0.82)',
  textMuted: '#9E9E9E',
  accent: '#4ADE80',
  onAccent: '#000000',
  gold: '#FFC72C',
  navActive: '#38BDF8',
  dim: 'rgba(0,0,0,0.62)',
  frame: '0 0 0 8px #111827, 0 16px 40px rgba(0,0,0,0.25)',
  dialogShadow: '0 12px 32px rgba(0,0,0,0.35)',
};

// 단계별 화면 스위치. DB(2단계, KAN-41)와 앱(3단계, KAN-43) 서버 API의 운영 배포와 함께 모두 켰다(KAN-57, KAN-62).
// 다음 단계 화면을 서버보다 먼저 만들 때 여기에 키를 추가하고 목 데이터 모드에서만 켠다.
// appNotices(앱 공지, KAN-101)는 서버 KAN-100이 운영에 나가면 true로 바꾼다.
export const STAGE_ENABLED = {
  db: true,
  app: true,
  appNotices: import.meta.env.VITE_USE_MOCK === 'true',
};

// 단계별 화면 스위치. DB(2단계, KAN-41)와 앱(3단계, KAN-43) 서버 API의 운영 배포와 함께 모두 켰다(KAN-57, KAN-62).
// 앱 공지(KAN-101)는 서버 KAN-100의 운영 배포(2026-12-01, 서버 릴리스 #130)와 함께 켰다.
// 다음 단계 화면을 서버보다 먼저 만들 때 여기에 키를 추가하고 목 데이터 모드에서만 켠다.
// 사용자 기록(KAN-135)은 서버 KAN-134의 운영 배포(2026-12-05, 서버 릴리스 #148)와 함께 켰다.
// AI 질문 채점(KAN-188)은 서버 KAN-187이 운영에 배포되면 true로 바꾼다. 그전에는 예시 데이터 모드에서만 보인다.
export const STAGE_ENABLED = {
  db: true,
  app: true,
  appNotices: true,
  installHistory: true,
  askGrading: import.meta.env.VITE_USE_MOCK === 'true',
};

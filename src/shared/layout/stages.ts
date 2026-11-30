// DB(2단계) 화면은 해당 단계 서버 API가 배포되면 켠다. 목 데이터 모드에서는 시안 확인용으로 모두 켠다.
// 앱(3단계) 화면은 서버 KAN-43 운영 배포와 함께 켠다(KAN-62).
const mock = import.meta.env.VITE_USE_MOCK === 'true';

export const STAGE_ENABLED = { db: mock, app: true };

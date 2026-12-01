// 예시 데이터 모드(VITE_USE_MOCK=true)에서만 main.tsx가 불러온다. 새 기능의 mock.ts는 여기에 추가한다.
import './shared/auth/mock';
import './shared/scrapeStatus/mock';
import './features/overview/mock';
import './features/server/mock';
import './features/scrape/mock';
import './features/db/mock';
import './features/app/mock';
import './shared/appNotices/mock';
import './features/appNotices/mock';

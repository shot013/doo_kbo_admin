import { ApiError } from '../../shared/api/client';
import { registerMocks } from '../../shared/api/mockRegistry';
import { applyMockInput, mockNoticeStore } from '../../shared/appNotices/mock';
import type { AppNotice, AppNoticeDeleteResponse } from './types';

// 목록과 등록은 shared/appNotices/mock.ts가, 수정과 삭제는 여기서 같은 목록을 고친다.
function find(id: string): number {
  const i = mockNoticeStore.items.findIndex((n) => n.id === Number(id));
  if (i < 0) throw new ApiError(404, '공지를 찾을 수 없어요.');
  return i;
}

registerMocks({
  '/admin/app-notices/:id': (_q, body, p): AppNotice => {
    const i = find(p.id);
    const updated = applyMockInput(mockNoticeStore.items[i], body);
    mockNoticeStore.items[i] = updated;
    return updated;
  },
  '/admin/app-notices/:id/delete': (_q, _b, p): AppNoticeDeleteResponse => {
    const i = find(p.id);
    const [removed] = mockNoticeStore.items.splice(i, 1);
    return { id: removed.id, deleted: true };
  },
});

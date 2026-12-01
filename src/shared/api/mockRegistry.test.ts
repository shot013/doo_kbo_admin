import { describe, expect, it } from 'vitest';
import { findMock, matchPath, registerMocks } from './mockRegistry';

describe('matchPath', () => {
  it('자리 표시 값을 꺼내고, 모양이 다르면 null을 준다', () => {
    expect(matchPath('/admin/x/:id', '/admin/x/3')).toEqual({ id: '3' });
    expect(matchPath('/admin/x/:id/delete', '/admin/x/3/delete')).toEqual({ id: '3' });
    expect(matchPath('/admin/x/:id', '/admin/x/3/delete')).toBeNull();
    expect(matchPath('/admin/x/:id', '/admin/y/3')).toBeNull();
  });
});

describe('findMock', () => {
  it('정확히 같은 경로를 먼저 찾고, 없으면 패턴으로 찾는다', () => {
    registerMocks({
      '/t/items': () => 'list',
      '/t/items/:id': (_q, _b, p) => `one ${p.id}`,
    });
    expect(findMock('/t/items')?.handler({}, undefined, {})).toBe('list');
    const hit = findMock('/t/items/7');
    expect(hit?.params).toEqual({ id: '7' });
    expect(hit?.handler({}, undefined, hit.params)).toBe('one 7');
    expect(findMock('/t/none')).toBeUndefined();
  });
});

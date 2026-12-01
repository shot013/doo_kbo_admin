import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePageReset } from './usePageReset';

describe('usePageReset', () => {
  it('조건이 바뀌면 1쪽으로, 같으면 고른 쪽을 유지한다', () => {
    const { result, rerender } = renderHook(({ k }) => usePageReset(k), {
      initialProps: { k: '7d' },
    });
    act(() => result.current[1](3));
    expect(result.current[0]).toBe(3);
    rerender({ k: '7d' });
    expect(result.current[0]).toBe(3);
    rerender({ k: 'today' });
    expect(result.current[0]).toBe(1);
  });
});

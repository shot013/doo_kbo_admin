import { describe, expect, it } from 'vitest';
import { pickTab, withTab } from './tabs';

describe('pickTab', () => {
  it('모르는 탭 이름이나 빈 값은 첫 탭이다', () => {
    expect(pickTab('foo', ['api', 'errors'])).toBe('api');
    expect(pickTab(null, ['api', 'errors'])).toBe('api');
    expect(pickTab('errors', ['api', 'errors'])).toBe('errors');
  });
});

describe('withTab', () => {
  it('탭만 바꾸고 다른 값은 남긴다', () => {
    expect(withTab(new URLSearchParams('tab=api&scope=all'), 'errors').toString()).toBe(
      'tab=errors&scope=all',
    );
  });
});

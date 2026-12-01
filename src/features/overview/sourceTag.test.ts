import { describe, expect, it } from 'vitest';
import { sourceTag } from './sourceTag';

describe('sourceTag', () => {
  it('아는 영역은 한국어 이름과 색이다', () => {
    expect(sourceTag('scrape')).toEqual({ color: 'orange', text: '스크래핑' });
  });

  it('모르는 영역은 받은 값 그대로 색 없이 보인다', () => {
    expect(sourceTag('db')).toEqual({ text: 'db' });
  });
});

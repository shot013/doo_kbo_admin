import { describe, expect, it } from 'vitest';
import { viaShare } from './viaShare';

describe('viaShare', () => {
  it('호출이 0건이면 비율 없이 null', () => {
    expect(viaShare({ directCount: 0, cloudfrontCount: 0 })).toEqual({
      cloudfrontPct: null,
      directPct: null,
    });
  });
  it('전부 CloudFront면 100%와 0%', () => {
    expect(viaShare({ directCount: 0, cloudfrontCount: 5 })).toEqual({
      cloudfrontPct: 100,
      directPct: 0,
    });
  });
  it('섞여 있으면 반올림한 비율의 합이 100', () => {
    expect(viaShare({ directCount: 164, cloudfrontCount: 383 })).toEqual({
      cloudfrontPct: 70,
      directPct: 30,
    });
  });
});

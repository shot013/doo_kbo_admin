import { describe, expect, it } from 'vitest';
import { dayOverDay } from './dayOverDay';

describe('dayOverDay', () => {
  it('어제 대비 변화율을 계산하고 어제가 0이면 null', () => {
    expect(dayOverDay(108, 100)).toBeCloseTo(0.08);
    expect(dayOverDay(90, 100)).toBeCloseTo(-0.1);
    expect(dayOverDay(5, 0)).toBeNull();
  });
});

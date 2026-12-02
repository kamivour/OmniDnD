import { describe, expect, it } from 'vitest';
import { gardenColumn, MIN_ROOM } from './garden';

describe('gardenColumn', () => {
  it('leaves narrow margins bare (phones, tablets, character screens)', () => {
    expect(gardenColumn(0)).toBe(0);
    expect(gardenColumn(MIN_ROOM - 1)).toBe(0);
  });

  it('fits the column inside the free margin, up to a cap', () => {
    expect(gardenColumn(MIN_ROOM)).toBe(MIN_ROOM - 16);
    expect(gardenColumn(130)).toBe(114);
    expect(gardenColumn(400)).toBe(150);
  });
});

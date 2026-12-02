import { describe, expect, it } from 'vitest';
import { frameColumn, MIN_ROOM } from './frame';

describe('frameColumn', () => {
  it('leaves narrow margins bare (phones, tablets, character screens)', () => {
    expect(frameColumn(0)).toBe(0);
    expect(frameColumn(MIN_ROOM - 1)).toBe(0);
  });

  it('fits the column inside the free margin, up to a cap', () => {
    expect(frameColumn(MIN_ROOM)).toBe(MIN_ROOM - 16);
    expect(frameColumn(130)).toBe(114);
    expect(frameColumn(400)).toBe(150);
  });
});

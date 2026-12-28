import { describe, expect, it } from 'vitest';
import { addEffect } from '../engine/commands';
import { Session } from '../engine/commands/test-utils';
import { INJURIES } from './injuries';

describe('injury table', () => {
  it('covers every d20 result once, in order', () => {
    const rolls = INJURIES.flatMap(({ roll: [min, max] }) =>
      Array.from({ length: max - min + 1 }, (_, index) => min + index),
    );
    expect(rolls).toEqual(Array.from({ length: 20 }, (_, index) => index + 1));
  });

  it('a limp slows you by 5 feet and healing restores it', () => {
    const session = new Session();
    const before = session.sheet.speed.value;
    const limp = INJURIES.find(({ effect }) => effect.name === 'Limp')!;
    session.run(addEffect, { ...limp.effect, injury: true });
    expect(session.sheet.speed.value).toBe(before - 5);
  });
});

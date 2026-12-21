import { describe, expect, it } from 'vitest';
import { damageOutcome, resolveHit, type DefenseSource } from './damage';

const sources: DefenseSource[] = [
  { name: 'Hellish Resistance', defenses: { resistances: ['fire'] } },
  { name: 'Fire Shield', defenses: { resistances: ['fire'] } },
  { name: 'Purity of Body', defenses: { immunities: ['poison'] } },
  { name: 'Curse', defenses: { vulnerabilities: ['cold', 'fire'] } },
];

describe('resolveHit', () => {
  it('adds same-type parts before halving', () => {
    const hit = resolveHit(
      [
        { amount: 5, type: 'fire' },
        { amount: 6, type: 'slashing' },
        { amount: 6, type: 'fire' },
      ],
      [{ name: 'Hellish Resistance', defenses: { resistances: ['fire'] } }],
    );
    // 5 and 6 halved one by one would be 2 + 3; together 11 halves to 5.
    expect(hit.lines).toEqual([
      {
        type: 'fire',
        raw: 11,
        amount: 5,
        applied: [{ kind: 'resistance', sources: ['Hellish Resistance'] }],
        ignored: [],
      },
      { type: 'slashing', raw: 6, amount: 6, applied: [], ignored: [] },
    ]);
    expect(hit).toMatchObject({ raw: 17, total: 11 });
  });

  it('immunity takes a type to 0 and hides other defenses for it', () => {
    const hit = resolveHit(
      [{ amount: 9, type: 'poison' }],
      [...sources, { name: 'Dwarven Resilience', defenses: { resistances: ['poison'] } }],
    );
    expect(hit.total).toBe(0);
    expect(hit.lines[0]!.applied).toEqual([{ kind: 'immunity', sources: ['Purity of Body'] }]);
  });

  it('doubles vulnerable damage and halves before doubling', () => {
    expect(resolveHit([{ amount: 7, type: 'cold' }], sources).total).toBe(14);
    // Two fire resistances count once: 25 → 12 → 24.
    const hit = resolveHit([{ amount: 25, type: 'fire' }], sources);
    expect(hit.total).toBe(24);
    expect(hit.lines[0]!.applied.map(({ kind }) => kind)).toEqual(['resistance', 'vulnerability']);
  });

  it('leaves untyped damage alone and skips defenses the table rules out', () => {
    expect(resolveHit([{ amount: 8 }], sources).total).toBe(8);
    const hit = resolveHit([{ amount: 10, type: 'fire' }], sources, ['fire']);
    expect(hit.total).toBe(10);
    expect(hit.lines[0]!.applied).toEqual([]);
    expect(hit.lines[0]!.ignored.map(({ kind }) => kind)).toEqual(['resistance', 'vulnerability']);
  });
});

describe('damageOutcome', () => {
  const live = { hp: 10, tempHp: 4, deathSaves: { success: 0, fail: 0 } };

  it('uses temporary HP first', () => {
    expect(damageOutcome(live, 20, 3)).toMatchObject({
      absorbed: 3,
      tempHp: 1,
      hp: 10,
      result: 'none',
    });
    expect(damageOutcome(live, 20, 9)).toMatchObject({
      absorbed: 4,
      tempHp: 0,
      hp: 5,
      result: 'hurt',
    });
  });

  it('drops to 0 HP or kills outright', () => {
    expect(damageOutcome(live, 20, 14)).toMatchObject({ hp: 0, result: 'down', dead: false });
    expect(damageOutcome(live, 20, 34)).toMatchObject({ result: 'instant-death', dead: true });
  });

  it('adds death save failures at 0 HP, two on a critical hit', () => {
    const down = { hp: 0, tempHp: 0, deathSaves: { success: 1, fail: 1 } };
    expect(damageOutcome(down, 20, 3)).toMatchObject({
      result: 'failures',
      failures: 1,
      dead: false,
    });
    expect(damageOutcome(down, 20, 3, true)).toMatchObject({ failures: 2, dead: true });
    const stable = { hp: 0, tempHp: 0, deathSaves: { success: 3, fail: 2 } };
    expect(damageOutcome(stable, 20, 3)).toMatchObject({ resetsStable: true, dead: false });
    expect(damageOutcome(down, 20, 0)).toMatchObject({ result: 'none', failures: 0 });
  });
});

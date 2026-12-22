import { describe, expect, it } from 'vitest';
import { dueUpkeep, upkeepOffers, UPKEEP_PERIOD_SECONDS } from '../calc/upkeep';
import { SECONDS_PER_DAY } from '../rules2014';
import { LiveStateSchema } from '../schema';
import { advanceTime } from './time';
import { addUpkeep, editUpkeep, payUpkeep, removeUpkeep, skipUpkeep } from './upkeep';
import { freshState, Session } from './test-utils';

const DUES = { name: 'Guild dues', unit: 'gp', amount: 5, period: 'month' } as const;

function session(gp = 12) {
  const state = structuredClone(freshState);
  state.live.currency = { cp: 0, sp: 0, ep: 0, gp, pp: 1 };
  return new Session(state);
}

describe('upkeep commands', () => {
  it('adds a cost due now, pays it a month ahead and undoes exactly', () => {
    const s = session();
    const start = s.live.clock.seconds;
    expect(s.run(addUpkeep, { ...DUES, featureId: 'feature.guild-membership' })).toMatch(
      /^Cost added: Guild dues: 5 gp a month; due Day /,
    );
    const [dues] = s.live.upkeep!;
    expect(dues).toMatchObject({ id: 'upkeep.guild-dues', dueAt: start });
    expect(LiveStateSchema.safeParse(s.live).success).toBe(true);

    const before = structuredClone(s.state);
    expect(s.run(payUpkeep, { id: dues!.id })).toMatch(
      /^Paid Guild dues: 5 gp \(12 → 7\); next due/,
    );
    expect(s.live.currency.gp).toBe(7);
    expect(s.live.upkeep![0]!.dueAt).toBe(start + 30 * SECONDS_PER_DAY);
    s.undo();
    expect(s.state).toEqual(before);
  });

  it('never exchanges coins to pay', () => {
    const s = session(3);
    s.run(addUpkeep, DUES);
    expect(s.preview(payUpkeep, { id: 'upkeep.guild-dues' })).toEqual({
      result: 'blocked',
      reasons: ['Not enough gp; other coins are not exchanged automatically'],
    });
  });

  it('skips without paying, edits and removes', () => {
    const s = session();
    s.run(addUpkeep, { ...DUES, period: 'week' });
    const id = s.live.upkeep![0]!.id;
    const due = s.live.upkeep![0]!.dueAt;
    expect(s.run(skipUpkeep, { id })).toMatch(/^Skipped Guild dues \(5 gp not paid\)/);
    expect(s.live.currency.gp).toBe(12);
    expect(s.live.upkeep![0]!.dueAt).toBe(due + UPKEEP_PERIOD_SECONDS.week);
    expect(s.run(editUpkeep, { id, amount: 2, unit: 'sp' })).toMatch(/Guild dues: 2 sp a week/);
    expect(s.run(removeUpkeep, { id })).toBe('Cost removed: Guild dues');
    expect(s.live.upkeep).toEqual([]);
    expect(s.preview(skipUpkeep, { id }).reasons).toEqual(['That cost is no longer on the list']);
  });

  it('blocks a second cost for the same feature and gives unique ids for the same name', () => {
    const s = session();
    s.run(addUpkeep, { ...DUES, featureId: 'feature.guild-membership' });
    expect(s.preview(addUpkeep, { ...DUES, featureId: 'feature.guild-membership' }).result).toBe(
      'blocked',
    );
    s.run(addUpkeep, DUES);
    expect(s.live.upkeep!.map((u) => u.id)).toEqual(['upkeep.guild-dues', 'upkeep.guild-dues-2']);
    expect(s.preview(addUpkeep, { ...DUES, amount: 0 }).result).toBe('blocked');
    expect(s.preview(addUpkeep, { ...DUES, name: '  ' }).result).toBe('blocked');
  });
});

describe('dueUpkeep', () => {
  it('counts missed periods as one reminder and clears once paid up', () => {
    const s = session(100);
    s.run(addUpkeep, { ...DUES, dueAt: s.live.clock.seconds + SECONDS_PER_DAY });
    expect(dueUpkeep(s.live)).toEqual([]);
    s.run(advanceTime, { seconds: 61 * SECONDS_PER_DAY });
    expect(dueUpkeep(s.live).map((d) => d.count)).toEqual([3]);
    s.run(payUpkeep, { id: 'upkeep.guild-dues' });
    s.run(skipUpkeep, { id: 'upkeep.guild-dues' });
    expect(dueUpkeep(s.live).map((d) => d.count)).toEqual([1]);
    s.run(payUpkeep, { id: 'upkeep.guild-dues' });
    expect(dueUpkeep(s.live)).toEqual([]);
  });

  it('offers guild dues only for Guild Membership until it is tracked', () => {
    const s = session();
    expect(upkeepOffers(['feature.guild-membership', 'feature.other'], s.live)).toEqual([
      { featureId: 'feature.guild-membership', upkeep: DUES },
    ]);
    s.run(addUpkeep, { ...DUES, featureId: 'feature.guild-membership' });
    expect(upkeepOffers(['feature.guild-membership'], s.live)).toEqual([]);
  });
});

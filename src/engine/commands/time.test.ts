import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import type { CharacterState } from '../calc/sheet';
import { endCombat, startCombat, startTurn } from './combat';
import { addEffect } from './effects';
import { completeLongRest, completeShortRest } from './rest';
import { dayNumber, dayStart, MAX_DAY } from '../clock';
import { SECONDS_PER_DAY } from '../rules2014';
import { runCommand, undo, type Command, type RunOptions } from './runner';
import { freshEconomy } from './shared';
import { castSpell } from './spells';
import { advanceDay } from './time';
import { advanceTime, freshState, Session, withLive } from './test-utils';

describe('advanceTime numeric bounds', () => {
  it.each([
    { now: 0, seconds: Number.MAX_SAFE_INTEGER + 1 },
    { now: freshState.live.clock.seconds, seconds: Number.MAX_SAFE_INTEGER },
    { now: Number.MAX_SAFE_INTEGER, seconds: 1 },
  ])('blocks an unsafe clock result from $now + $seconds without state or log changes', (input) => {
    const session = new Session(withLive(freshState, { clock: { seconds: input.now } }));
    const before = session.state;

    expect(session.try(advanceTime, { seconds: input.seconds })).toEqual({
      result: 'blocked',
      reasons: ['Time advance exceeds the supported game clock range'],
    });
    expect(session.state).toBe(before);
    expect(session.events).toEqual([]);
  });

  it.each(['assisted', 'manual'] as const)(
    'keeps numeric blocks enforced in %s mode even when forced',
    (automation) => {
      expect(
        runCommand(advanceTime, freshState, { seconds: Number.MAX_SAFE_INTEGER }, registry, {
          eventId: 'oversized-clock',
          realTime: '2026-11-04T08:00:00.000Z',
          automation,
          force: true,
        }),
      ).toEqual({
        result: 'blocked',
        reasons: ['Time advance exceeds the supported game clock range'],
      });
    },
  );

  it('accepts the exact safe clock limit and restores it with Undo', () => {
    const seconds = 3600;
    const session = new Session(
      withLive(freshState, { clock: { seconds: Number.MAX_SAFE_INTEGER - seconds } }),
    );
    const before = session.state;

    session.run(advanceTime, { seconds });
    expect(session.live.clock.seconds).toBe(Number.MAX_SAFE_INTEGER);
    expect(session.events[0]?.gameSeconds).toBe(before.live.clock.seconds);
    session.undo();
    expect(session.state).toEqual(before);
  });
});

function clockCase<Payload>(
  name: string,
  command: Command<Payload>,
  payload: Payload,
  advanceSeconds: number,
  deadlineSeconds = advanceSeconds,
  prepare: (state: CharacterState) => CharacterState = (state) => state,
) {
  return {
    name,
    advanceSeconds,
    deadlineSeconds,
    run: (state: CharacterState, options: RunOptions) =>
      runCommand(command, prepare(state), payload, registry, options),
    prepare,
  };
}

const combatRound = (round: number) => (state: CharacterState) =>
  withLive(state, { combat: { round, turnActive: false, economy: freshEconomy() } });

const selectSpell = (spellId: string) => (state: CharacterState) => ({
  ...state,
  build: {
    ...state.build,
    spells: [{ classId: 'class.bard', known: [spellId] }],
  },
});

const timePassingCases = [
  clockCase('short rest', completeShortRest, {}, 3600),
  clockCase('long rest', completeLongRest, null, 28800),
  clockCase('later Start Turn', startTurn, null, 6, 6, combatRound(1)),
  clockCase('End Combat', endCombat, null, 6, 6, combatRound(0)),
  clockCase(
    'ritual spell with concentration deadline',
    castSpell,
    { spellId: 'spell.detect-magic', ritual: true },
    600,
    1200,
    selectSpell('spell.detect-magic'),
  ),
  clockCase(
    'long casting time',
    castSpell,
    { spellId: 'spell.mending' },
    60,
    60,
    selectSpell('spell.mending'),
  ),
  clockCase(
    'concentration spell deadline',
    castSpell,
    { spellId: 'spell.faerie-fire', slotLevel: 1 },
    0,
    60,
  ),
  clockCase(
    'self effect spell deadline',
    castSpell,
    { spellId: 'spell.disguise-self', slotLevel: 1 },
    0,
    3600,
  ),
  clockCase('manual effect deadline', addEffect, { name: 'Ward', durationSeconds: 60 }, 0, 60),
];

const clockOptions = { eventId: 'boundary-clock', realTime: '2026-11-04T08:00:00.000Z' };

describe('commands at the supported game clock boundary', () => {
  it.each(timePassingCases)('blocks $name before an unsafe time is written', (testCase) => {
    const state = withLive(freshState, {
      clock: { seconds: Number.MAX_SAFE_INTEGER - testCase.deadlineSeconds + 1 },
    });
    const before = structuredClone(state);

    for (const automation of ['assisted', 'manual'] as const) {
      expect(testCase.run(state, { ...clockOptions, automation, force: true })).toEqual({
        result: 'blocked',
        reasons: ['Time advance exceeds the supported game clock range'],
      });
    }
    expect(state).toEqual(before);
  });

  it.each(timePassingCases)('allows $name at the exact safe limit with exact Undo', (testCase) => {
    const state = withLive(freshState, {
      clock: { seconds: Number.MAX_SAFE_INTEGER - testCase.deadlineSeconds },
    });
    const result = testCase.run(state, clockOptions);
    expect(result.result).toBe('ok');
    if (result.result !== 'ok') throw new Error(result.reasons.join('; '));
    // The clock never leaves its day, so a rest that would pass midnight stops just before it.
    expect(result.next.live.clock.seconds).toBe(
      Math.min(
        state.live.clock.seconds + testCase.advanceSeconds,
        dayNumber(state.live.clock.seconds) * SECONDS_PER_DAY - 1,
      ),
    );
    expect(
      undo(result.next, [result.event], { ...clockOptions, eventId: 'undo-boundary-clock' }),
    ).toMatchObject({ result: 'ok', next: testCase.prepare(state) });
  });

  it('allows starting combat and its first turn at the maximum clock without advancing it', () => {
    const session = new Session(
      withLive(freshState, { clock: { seconds: Number.MAX_SAFE_INTEGER } }),
    );
    session.run(startCombat, null);
    session.run(startTurn, null);
    expect(session.live.clock.seconds).toBe(Number.MAX_SAFE_INTEGER);
    expect(session.live.combat).toMatchObject({ round: 1, turnActive: true });
  });

  it('keeps untracked spell durations and in-combat casting time outside the clock guard', () => {
    const state = withLive(freshState, { clock: { seconds: Number.MAX_SAFE_INTEGER } });
    const illusion = runCommand(
      castSpell,
      state,
      { spellId: 'spell.minor-illusion' },
      registry,
      clockOptions,
    );
    expect(illusion).toMatchObject({
      result: 'ok',
      next: { live: { clock: state.live.clock, effects: [] } },
    });
    const inCombat = combatRound(1)(selectSpell('spell.mending')(state));
    const mending = runCommand(castSpell, inCombat, { spellId: 'spell.mending' }, registry, {
      ...clockOptions,
      force: true,
    });
    expect(mending).toMatchObject({
      result: 'ok',
      next: { live: { clock: state.live.clock } },
      event: { override: true },
    });
  });

  it('blocks an unsafe manual effect duration and preserves ordinary invalid-input messages', () => {
    const session = new Session(withLive(freshState, { clock: { seconds: 0 } }));
    expect(
      session.try(addEffect, { name: 'Ward', durationSeconds: Number.MAX_SAFE_INTEGER + 1 }),
    ).toEqual({
      result: 'blocked',
      reasons: ['Time advance exceeds the supported game clock range'],
    });
    expect(session.try(addEffect, { name: 'Ward', durationSeconds: 0 })).toEqual({
      result: 'blocked',
      reasons: ['Duration in seconds must be a whole number of at least 1'],
    });
  });
});

describe('time within a day', () => {
  it('never changes the day and keeps the time each effect has left', () => {
    const session = new Session();
    session.run(addEffect, { name: 'Short ward', durationSeconds: 8 * 3600 });
    session.run(addEffect, { name: 'Long ward', durationSeconds: 24 * 3600 });
    session.run(completeLongRest, null);
    const first = session.live.lastLongRestEnd!;
    session.run(completeLongRest, null, true);
    expect(dayNumber(session.live.clock.seconds)).toBe(1);
    expect(session.live.effects.map(({ name }) => name)).toEqual(['Long ward']);
    expect(session.live.effects[0]!.endsAt! - session.live.clock.seconds).toBe(8 * 3600);
    expect(session.live.lastLongRestEnd).toBe(session.live.clock.seconds);
    expect(session.run(completeLongRest, null, true)).toContain('Long ward ended');
    expect(first).toBeLessThan(session.live.clock.seconds);
  });

  it('keeps a stored spell tied to its own rest when a later rest stops at midnight', () => {
    const state = withLive(freshState, {
      clock: { seconds: 20 * 3600 },
      lastLongRestEnd: 20 * 3600,
      storedSpellItem: {
        instanceId: 'x',
        spellId: 'spell.faerie-fire',
        limit: 2,
        spent: 0,
        restEnd: 20 * 3600,
      },
    });
    const session = new Session(state);
    session.run(advanceTime, { seconds: 8 * 3600 });
    expect(session.live.storedSpellItem!.restEnd).toBe(session.live.lastLongRestEnd);
    expect(session.live.clock.seconds - session.live.lastLongRestEnd!).toBe(8 * 3600);
  });
});

describe('advanceDay', () => {
  it('goes to a later day, spending 24 hours a day, and undoes exactly', () => {
    const session = new Session();
    session.run(completeShortRest, {});
    session.run(castSpell, { spellId: 'spell.invisibility', slotLevel: 2 });
    session.run(addEffect, { name: 'One-day ward', durationSeconds: 24 * 3600 });
    session.run(addEffect, { name: 'Curse', durationSeconds: 3 * 24 * 3600 });
    const before = session.state;
    expect(session.run(advanceDay, { day: 3 })).toBe(
      'Day 1 → Day 3; Invisibility ended; One-day ward ended',
    );
    expect(session.live.clock.seconds).toBe(dayStart(3));
    expect(session.live.effects[0]!.endsAt! - session.live.clock.seconds).toBe(24 * 3600);
    session.undo();
    expect(session.state).toEqual(before);
  });

  it('only moves forward, and warns in combat', () => {
    const session = new Session();
    expect(session.preview(advanceDay, { day: 1 })).toEqual({
      result: 'blocked',
      reasons: ['Choose a day after Day 1'],
    });
    for (const day of [0, 1.5, MAX_DAY + 1])
      expect(session.preview(advanceDay, { day }).result).toBe('blocked');
    session.run(startCombat, null);
    expect(session.preview(advanceDay, { day: 2 })).toEqual({
      result: 'warn',
      reasons: ['In combat: end combat before a new day'],
    });
  });
});

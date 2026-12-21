import { describe, expect, it } from 'vitest';
import seed from '../../../data/characters/the-fool.json';
import { registry } from '../../data/registry';
import { ExportFileSchema, LiveStateSchema } from '../schema';
import { setInspiration, type SetInspirationPayload } from './inspiration';
import { runCommand, undo } from './runner';
import { freshState, Session, withLive } from './test-utils';

const options = { eventId: 'inspiration-change', realTime: '2026-11-04T10:00:00.000Z' };

describe('ordinary Inspiration compatibility', () => {
  it('reads legacy absence as false without adding or rewriting the field', () => {
    const before = structuredClone(seed);
    const parsed = ExportFileSchema.parse(seed);
    expect(parsed.live.inspiration ?? false).toBe(false);
    expect(parsed.live).not.toHaveProperty('inspiration');
    expect(parsed).toEqual(before);
    expect(ExportFileSchema.parse(JSON.parse(JSON.stringify(parsed)))).toEqual(parsed);
    expect(seed).toEqual(before);
  });

  it.each([
    [true, 1],
    [false, 0],
    [3, 3],
  ])('reads saved Inspiration %j as %i points and round-trips it', (inspiration, points) => {
    const file = ExportFileSchema.parse({ ...seed, live: { ...seed.live, inspiration } });
    expect(file.live.inspiration).toBe(points);
    expect(ExportFileSchema.parse(JSON.parse(JSON.stringify(file)))).toEqual(file);
  });

  it.each([null, -1, 1.5, 'false', [], {}])(
    'rejects invalid saved Inspiration %j',
    (inspiration) => {
      expect(LiveStateSchema.safeParse({ ...freshState.live, inspiration }).success).toBe(false);
    },
  );
});

describe('setInspiration', () => {
  it.each(['assisted', 'manual'] as const)(
    'logs only the chosen field in %s mode and Undo restores legacy absence exactly',
    (automation) => {
      const before = structuredClone(freshState);
      const result = runCommand(setInspiration, freshState, { inspired: true }, registry, {
        ...options,
        automation,
      });
      expect(result.result).toBe('ok');
      if (result.result !== 'ok') throw new Error(result.reasons.join('; '));
      expect(result.next).toEqual({ ...before, live: { ...before.live, inspiration: 1 } });
      expect(result.event).toMatchObject({
        command: 'setInspiration',
        text: 'Inspiration on',
        patches: [{ op: 'add', path: ['live', 'inspiration'], value: 1 }],
        inversePatches: [{ op: 'remove', path: ['live', 'inspiration'] }],
      });
      expect(result.event.override).toBeUndefined();
      expect(freshState).toEqual(before);
      const file = ExportFileSchema.parse(
        JSON.parse(JSON.stringify({ ...seed, ...result.next, events: [result.event] })),
      );
      const restored = undo(
        { campaign: file.campaign, build: file.build, live: file.live },
        file.events,
        { ...options, eventId: 'undo-inspiration-change' },
      );
      expect(restored.result).toBe('ok');
      if (restored.result !== 'ok') throw new Error(restored.reasons.join('; '));
      expect(restored.next).toEqual(before);
      expect(restored.next.live).not.toHaveProperty('inspiration');
    },
  );

  it.each([1, 0])(
    'turns off explicit Inspiration %s without touching Bardic Inspiration',
    (inspiration) => {
      const initial = withLive(freshState, {
        inspiration,
        featureUsesSpent: { 'feature.bard.bardic-inspiration': 2 },
      });
      const session = new Session(initial);
      expect(session.run(setInspiration, { inspired: false })).toBe('Inspiration off');
      expect(session.state).toEqual({ ...initial, live: { ...initial.live, inspiration: 0 } });
      session.undo();
      expect(session.state).toEqual(initial);
    },
  );

  it.each([
    null,
    [],
    {},
    { inspired: 'true' },
    { inspired: 1 },
    { inspired: null },
    { inspired: true, extra: false },
    { count: -1 },
    { count: 1.5 },
    { count: 2, inspired: true },
  ])('blocks invalid payload %j in both modes even when forced', (payload) => {
    const before = structuredClone(freshState);
    for (const automation of ['assisted', 'manual'] as const) {
      expect(
        runCommand(setInspiration, freshState, payload as SetInspirationPayload, registry, {
          ...options,
          automation,
          force: true,
        }),
      ).toEqual({
        result: 'blocked',
        reasons: ['Inspiration details are invalid'],
      });
    }
    expect(freshState).toEqual(before);
  });
});

describe('Inspiration that stacks (D287)', () => {
  const stacking = (cap = '') =>
    ({
      ...freshState,
      campaign: {
        ...freshState.campaign,
        optionalRules: {
          ...freshState.campaign.optionalRules,
          inspirationStacks: true,
          inspirationCap: cap,
        },
      },
    }) satisfies typeof freshState;

  it('holds at most one point by the 2014 rules', () => {
    const session = new Session(freshState);
    expect(session.run(setInspiration, { count: 1 })).toBe('Inspiration 1');
    expect(session.preview(setInspiration, { count: 2 })).toEqual({
      result: 'blocked',
      reasons: ['Inspiration does not stack in this campaign'],
    });
  });

  it('counts up to the cap when the house rule is on, and Undo restores each step', () => {
    const session = new Session(stacking('3'));
    session.run(setInspiration, { count: 1 });
    session.run(setInspiration, { count: 2 });
    expect(session.run(setInspiration, { count: 3 })).toBe('Inspiration 3');
    expect(session.preview(setInspiration, { count: 4 })).toEqual({
      result: 'blocked',
      reasons: ['Inspiration is capped at 3 in this campaign'],
    });
    session.undo();
    expect(session.state.live.inspiration).toBe(2);
  });

  it('has no limit without a cap', () => {
    const session = new Session(stacking());
    expect(session.run(setInspiration, { count: 12 })).toBe('Inspiration 12');
  });

  it('keeps stored points after the rule is turned off and lets them be spent', () => {
    const session = new Session(withLive(freshState, { inspiration: 3 }));
    expect(session.preview(setInspiration, { count: 4 }).result).toBe('blocked');
    expect(session.run(setInspiration, { count: 2 })).toBe('Inspiration 2');
  });
});

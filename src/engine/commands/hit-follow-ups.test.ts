import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { LiveStateSchema } from '../schema';
import { resolveHitFollowUp } from './effects';
import { applyDamage } from './hp';
import { runCommand } from './runner';
import { freshState, Session } from './test-utils';

function hit(source: { id?: string; text?: string }) {
  const session = new Session();
  session.run(applyDamage, { parts: [{ amount: 3, type: 'poison' }], source });
  return { session, id: session.events.at(-1)!.id };
}

describe('hit follow-ups', () => {
  it('queues a hit with a source until the player records or dismisses it', () => {
    const { session, id } = hit({ text: 'Giant spider' });
    expect(session.live.hitFollowUps).toEqual([{ id, name: 'Giant spider' }]);
    expect(LiveStateSchema.safeParse(session.live).success).toBe(true);
    const before = structuredClone(session.state);

    expect(
      session.run(resolveHitFollowUp, { id, outcome: 'record', conditions: ['poisoned'] }),
    ).toBe('Effect added: Giant spider');
    expect(session.live.effects.at(-1)).toMatchObject({
      name: 'Giant spider',
      conditions: ['poisoned'],
    });
    expect(Object.hasOwn(session.live, 'hitFollowUps')).toBe(false);
    expect(session.sheet.conditions).toContain('poisoned');
    session.undo();
    expect(session.state).toEqual(before);

    expect(session.run(resolveHitFollowUp, { id, outcome: 'dismiss' })).toBe(
      'Follow-up dismissed: Giant spider',
    );
    expect(session.live.effects.some(({ name }) => name === 'Giant spider')).toBe(false);
    expect(session.preview(resolveHitFollowUp, { id, outcome: 'dismiss' })).toEqual({
      result: 'blocked',
      reasons: ['That follow-up is no longer waiting'],
    });
  });

  it('needs a confirmed condition unless the source spell gives one', () => {
    const free = hit({ text: 'Trap' });
    expect(
      free.session.preview(resolveHitFollowUp, { id: free.id, outcome: 'record', conditions: [] }),
    ).toEqual({ result: 'blocked', reasons: ['Pick a condition to record'] });

    const spell = hit({ id: 'spell.invisibility' });
    expect(spell.session.live.hitFollowUps).toEqual([
      { id: spell.id, name: 'Invisibility', sourceId: 'spell.invisibility' },
    ]);
    spell.session.run(resolveHitFollowUp, { id: spell.id, outcome: 'record', conditions: [] });
    expect(spell.session.live.effects.at(-1)).toMatchObject({
      name: 'Invisibility',
      sourceId: 'spell.invisibility',
      conditions: ['invisible'],
    });
  });

  it('queues nothing without a source or in Manual mode', () => {
    const session = new Session();
    session.run(applyDamage, { amount: 2 });
    expect(session.live.hitFollowUps).toBeUndefined();
    const manual = runCommand(
      applyDamage,
      freshState,
      { amount: 2, source: { text: 'Ogre' } },
      registry,
      { eventId: 'manual-hit', realTime: '2026-12-21T08:00:00.000Z', automation: 'manual' },
    );
    expect(manual.result === 'ok' && manual.next.live.hitFollowUps).toBeUndefined();
  });

  it('blocks malformed follow-up payloads', () => {
    const { session, id } = hit({ text: 'Ghoul' });
    for (const payload of [
      { id },
      { id, outcome: 'record' },
      { id, outcome: 'record', conditions: ['sleepy'] },
      { id, outcome: 'dismiss', extra: 1 },
    ]) {
      expect(session.preview(resolveHitFollowUp, payload as never).result).toBe('blocked');
    }
  });
});

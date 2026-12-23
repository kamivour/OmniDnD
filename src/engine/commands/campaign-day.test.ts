import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { replayClock, type ClockChange, type ClockEvent } from '../campaign-clock';
import { dayNumber, dayStart } from '../clock';
import { SECONDS_PER_DAY } from '../rules2014';
import { LiveStateSchema } from '../schema';
import { followCampaignClock, NOT_RESTORED } from './campaign-day';
import { startCombat } from './combat';
import { addEffect, editEffect, removeEffect } from './effects';
import { applyDamage } from './hp';
import { addInventoryItem } from './inventory';
import { spendItemCharges } from './items';
import { completeLongRest } from './rest';
import { castSpell } from './spells';
import { freshState, Session, withLive } from './test-utils';
import { addUpkeep, payUpkeep } from './upkeep';

const NAMES: Record<string, string> = { dm: 'Mai' };

/** A campaign whose DM events a character follows, as on its owner's device. */
class Table {
  events: ClockEvent[] = [];

  add(id: string, change: ClockChange) {
    this.events.push({
      id,
      campaignId: 'camp',
      authorId: 'dm',
      createdAt: '2026-12-01T10:00:00.000Z',
      change,
    });
  }

  follow(session: Session): string[] {
    const clock = replayClock(this.events);
    const result = followCampaignClock(
      session.state,
      session.events,
      clock,
      (id) => NAMES[id] ?? '?',
      registry,
    );
    if (!result) return [];
    session.state = result.next;
    session.events = result.events;
    expect(LiveStateSchema.safeParse(session.live).success).toBe(true);
    expect(this.follow(session)).toEqual([]);
    return result.added.map((event) => event.text);
  }
}

const day = (session: Session) => dayNumber(session.live.clock.seconds);
const left = (session: Session, name: string) => {
  const effect = session.live.effects.find((row) => row.name === name);
  return effect && effect.endsAt! - session.live.clock.seconds;
};
const names = (session: Session) => session.live.effects.map((effect) => effect.name);

function started(start = 1) {
  const session = new Session(structuredClone(freshState));
  const table = new Table();
  table.add('s', { kind: 'start', day: start });
  return { session, table };
}

describe('aligning with the campaign day', () => {
  it('moves the calendar without time passing', () => {
    const { session, table } = started(14);
    session.run(addEffect, { name: 'Ward', durationSeconds: 3600 });
    session.run(addUpkeep, { name: 'Dues', unit: 'gp', amount: 1, period: 'month' });
    session.run(completeLongRest, null);
    session.run(addEffect, { name: 'Ward', durationSeconds: 3600 });
    const { live } = session;
    const texts = table.follow(session);
    expect(texts).toEqual(['Day 1 → Day 14 to match the campaign; no time passed']);
    expect(day(session)).toBe(14);
    expect(left(session, 'Ward')).toBe(3600);
    const shift = 13 * SECONDS_PER_DAY;
    expect(session.live.lastLongRestEnd).toBe(live.lastLongRestEnd! + shift);
    expect(session.live.upkeep![0]!.dueAt).toBe(live.upkeep![0]!.dueAt + shift);
    expect(session.events.at(-1)).toMatchObject({
      dm: { byId: 'dm', by: 'Mai', groupId: 'clock:s' },
    });
    expect(() => session.undo()).toThrow('made by the DM');
  });

  it('undoing the start gives the character its own day back', () => {
    const { session, table } = started(14);
    session.run(addEffect, { name: 'Ward', durationSeconds: 3600 });
    const before = session.state;
    table.follow(session);
    table.add('u', { kind: 'undo', eventId: 's' });
    expect(table.follow(session)).toEqual(['Undo: Day 14 → Day 1']);
    expect(session.live).toEqual({ ...before.live, clock: { ...before.live.clock, synced: 'u' } });
    table.add('s2', { kind: 'start', day: 3 });
    table.follow(session);
    expect(day(session)).toBe(3);
  });

  it('a character that joins later goes straight to the campaign day', () => {
    const { session, table } = started(14);
    table.add('a', { kind: 'set', day: 20 });
    session.run(addEffect, { name: 'Ward', durationSeconds: 3600 });
    expect(table.follow(session)).toHaveLength(1);
    expect(day(session)).toBe(20);
    expect(names(session)).toEqual(['Ward']);
  });

  it('can move back, keeping stored dates valid', () => {
    const { session, table } = started(2);
    session.nextDay(9);
    session.run(completeLongRest, null);
    session.run(addUpkeep, { name: 'Dues', unit: 'gp', amount: 1, period: 'month' });
    table.follow(session);
    expect(day(session)).toBe(2);
    expect(session.live.lastLongRestEnd).toBeLessThanOrEqual(session.live.clock.seconds);
  });
});

describe('following a new campaign day', () => {
  it('ends effects and recharges, one entry per change', () => {
    const { session, table } = started();
    session.run(addInventoryItem, {
      instanceId: 'wand',
      itemId: 'item.wand-of-magic-missiles',
      quantity: 1,
    });
    session.run(addEffect, { name: 'One-day ward', durationSeconds: SECONDS_PER_DAY });
    session.run(addEffect, { name: 'Curse', durationSeconds: 5 * SECONDS_PER_DAY });
    table.follow(session);
    table.add('a', { kind: 'set', day: 2 });
    table.add('b', { kind: 'set', day: 4 });
    expect(table.follow(session)).toEqual([
      'Day 1 → Day 2 (campaign day); One-day ward ended',
      'Day 2 → Day 4 (campaign day)',
    ]);
    expect(session.live.clock).toEqual({ seconds: dayStart(4), synced: 'b' });
    expect(left(session, 'Curse')).toBe(2 * SECONDS_PER_DAY);
  });

  it('works during combat and leaves a change that was undone meanwhile out', () => {
    const { session, table } = started();
    table.follow(session);
    session.run(addEffect, { name: 'Ward', durationSeconds: 3600 });
    session.run(startCombat, null);
    table.add('a', { kind: 'set', day: 9 });
    table.add('u', { kind: 'undo', eventId: 'a' });
    expect(table.follow(session)).toEqual([]);
    expect(names(session)).toEqual(['Ward']);
    table.add('b', { kind: 'set', day: 2 });
    expect(table.follow(session)).toEqual(['Day 1 → Day 2 (campaign day); Ward ended']);
  });

  it('realigns a character whose own day drifted', () => {
    const { session, table } = started(5);
    table.follow(session);
    session.nextDay(3);
    table.add('a', { kind: 'set', day: 6 });
    expect(table.follow(session)).toEqual(['Day 8 → Day 6 to match the campaign; no time passed']);
  });
});

describe('undoing a campaign day', () => {
  function advanced(prepare: (session: Session) => void, to = 2) {
    const { session, table } = started();
    table.follow(session);
    prepare(session);
    const before = session.state;
    table.add('a', { kind: 'set', day: to });
    table.follow(session);
    const undo = () => {
      table.add('u', { kind: 'undo', eventId: 'a' });
      return table.follow(session);
    };
    return { session, table, before, undo };
  }

  it('restores ended effects, concentration and timers exactly', () => {
    const { session, before, undo } = advanced((s) => {
      s.run(castSpell, { spellId: 'spell.invisibility', slotLevel: 2 });
      s.run(addEffect, { name: 'Curse', durationSeconds: 5 * SECONDS_PER_DAY });
    });
    expect(session.live.concentration).toBeUndefined();
    expect(undo()).toEqual(['Undo: Day 2 → Day 1']);
    expect(session.live).toEqual({ ...before.live, clock: { ...before.live.clock, synced: 'u' } });
    expect(session.events.find(({ id }) => id === 'day:a')?.undoneBy).toBe('day:u');
  });

  it('keeps what the player did afterwards', () => {
    const { session, undo } = advanced((s) => {
      s.run(addEffect, { name: 'Ward', durationSeconds: 3600 });
      s.run(addEffect, { name: 'Curse', durationSeconds: 5 * SECONDS_PER_DAY });
      s.run(addEffect, { name: 'Boon', durationSeconds: 5 * SECONDS_PER_DAY });
    });
    session.run(applyDamage, { amount: 4 });
    session.run(addEffect, { name: 'New', durationSeconds: 600 });
    const id = (name: string) => session.live.effects.find((row) => row.name === name)!.id;
    session.run(removeEffect, { effectId: id('Curse') });
    session.run(editEffect, { effectId: id('Boon'), name: 'Boon', note: 'changed' });
    const { hp } = session.live;
    expect(undo()).toEqual(['Undo: Day 2 → Day 1']);
    expect(session.live.hp).toBe(hp);
    expect(names(session).sort()).toEqual(['Boon', 'New', 'Ward']);
    expect(left(session, 'New')).toBe(600);
    expect(left(session, 'Ward')).toBe(3600);
    expect(session.live.effects.find((row) => row.name === 'Boon')?.note).toBe('changed');
  });

  it('a new concentration stays, and the old spell is named', () => {
    const { session, undo } = advanced((s) =>
      s.run(castSpell, { spellId: 'spell.invisibility', slotLevel: 2 }),
    );
    session.run(castSpell, { spellId: 'spell.faerie-fire', slotLevel: 1 });
    expect(undo()[0]).toContain('not restored, changed since: concentration on Invisibility');
    expect(session.live.concentration?.spellId).toBe('spell.faerie-fire');
    expect(session.live.effects.every((effect) => effect.name !== 'Invisibility')).toBe(true);
  });

  it('takes a dawn recharge back, unless charges were used since', () => {
    const wand = (s: Session) => {
      s.run(addInventoryItem, {
        instanceId: 'w',
        itemId: 'item.wand-of-magic-missiles',
        quantity: 1,
      });
      s.run(spendItemCharges, { instanceId: 'w', count: 3 });
    };
    const untouched = advanced(wand);
    expect(untouched.session.live.items.w!.rechargePending).toBe(true);
    untouched.undo();
    expect(untouched.session.live.items.w).toEqual(untouched.before.live.items.w);

    const used = advanced((s) => {
      s.run(addInventoryItem, { instanceId: 'e', itemId: 'item.eyes-of-charming', quantity: 1 });
      s.run(spendItemCharges, { instanceId: 'e', count: 2 }, true);
    });
    expect(used.session.live.items.e!.charges).toBe(3);
    used.session.run(spendItemCharges, { instanceId: 'e', count: 1 }, true);
    expect(used.undo()).toEqual([
      'Undo: Day 2 → Day 1; not restored, changed since: Eyes of Charming',
    ]);
    expect(used.session.live.items.e!.charges).toBe(2);
  });

  it('keeps a payment and its due date', () => {
    const { session, undo } = advanced((s) => {
      s.state = withLive(s.state, { currency: { ...s.live.currency, gp: 20 } });
      s.run(addUpkeep, { name: 'Dues', unit: 'gp', amount: 5, period: 'month' });
    });
    session.run(payUpkeep, { id: 'upkeep.dues' });
    const { dueAt } = session.live.upkeep![0]!;
    undo();
    expect(session.live.upkeep![0]!.dueAt).toBe(dueAt);
    expect(session.live.currency.gp).toBe(15);
  });

  it('keeps a long rest taken on the later day', () => {
    const { session, undo } = advanced((s) => s.run(applyDamage, { amount: 5 }));
    session.run(completeLongRest, null, true);
    undo();
    expect(day(session)).toBe(1);
    expect(session.live.hp).toBe(19);
    expect(session.live.lastLongRestEnd).toBeLessThanOrEqual(session.live.clock.seconds);
  });

  it('undoes several days in turn', () => {
    const { session, table, before } = advanced((s) =>
      s.run(addEffect, { name: 'Curse', durationSeconds: 2 * SECONDS_PER_DAY }),
    );
    table.add('b', { kind: 'set', day: 5 });
    table.follow(session);
    expect(names(session)).toEqual([]);
    table.add('u1', { kind: 'undo', eventId: 'b' });
    table.follow(session);
    table.add('u2', { kind: 'undo', eventId: 'a' });
    table.follow(session);
    expect(session.live).toEqual({
      ...before.live,
      clock: { ...before.live.clock, synced: 'u2' },
    });
  });

  it('says so when a full log no longer holds the day change', () => {
    const { session, undo } = advanced((s) =>
      s.run(addEffect, { name: 'Ward', durationSeconds: 3600 }),
    );
    const filler = session.events.at(-1)!;
    session.events = Array.from({ length: 500 }, (_, n) => ({ ...filler, id: `x${n}` }));
    expect(undo()[0]).toContain(NOT_RESTORED);
    expect(day(session)).toBe(1);
  });
});

import { describe, expect, it } from 'vitest';
import {
  AssetEventSchema,
  canUndo,
  previewAssetChange,
  replayAssets,
  vehicleDamage,
  type AssetChange,
  type AssetEvent,
} from './party-assets';

const DM = 'dm';
const ctx = { dmIds: new Set([DM]) };
let n = 0;
const ev = (authorId: string, change: AssetChange): AssetEvent => ({
  id: `e${++n}`,
  campaignId: 'c1',
  authorId,
  createdAt: '2026-12-22T10:00:00.000Z',
  change,
});

const boat = (author = DM) =>
  ev(author, {
    kind: 'addVehicle',
    vehicleId: 'boat',
    name: "Mermaid's Kiss",
    type: 'keelboat',
    ac: 15,
    maxHp: 100,
    threshold: 10,
  });

describe('vehicleDamage', () => {
  it('ignores damage below the threshold and takes all of it at or above', () => {
    expect(vehicleDamage({ hp: 58, threshold: 10 }, 8)).toMatchObject({ hp: 58, below: true });
    expect(vehicleDamage({ hp: 58, threshold: 10 }, 10)).toMatchObject({ hp: 48, below: false });
    expect(vehicleDamage({ hp: 5, threshold: 0 }, 9).text).toBe(
      'took 9 damage (HP 5 → 0); wrecked',
    );
  });
});

describe('replayAssets', () => {
  it('replays two players damaging the boat at once without losing either hit', () => {
    const events = [
      boat(),
      ev('mira', { kind: 'damageVehicle', vehicleId: 'boat', amount: 14 }),
      ev('oz', { kind: 'damageVehicle', vehicleId: 'boat', amount: 20 }),
      ev('oz', { kind: 'damageVehicle', vehicleId: 'boat', amount: 4 }),
      ev('tam', { kind: 'repairVehicle', vehicleId: 'boat', amount: 50 }),
    ];
    const { assets, history } = replayAssets(events, ctx);
    expect(assets.vehicles[0]).toMatchObject({ hp: 100, type: 'keelboat' });
    expect(history.map((h) => h.text)).toEqual([
      "Added Mermaid's Kiss (AC 15, HP 100, threshold 10)",
      "Mermaid's Kiss: took 14 damage (HP 100 → 86)",
      "Mermaid's Kiss: took 20 damage (HP 86 → 66)",
      "Mermaid's Kiss: 4 damage is below the threshold of 10: no damage",
      "Mermaid's Kiss repaired 50 (HP 66 → 100)",
    ]);
    expect(events.every((e) => AssetEventSchema.safeParse(e).success)).toBe(true);
  });

  it('moves coins in and out and rejects taking more than the pool has', () => {
    const { assets, history } = replayAssets(
      [
        ev('oz', {
          kind: 'treasury',
          direction: 'in',
          unit: 'gp',
          amount: 30,
          characterId: 'oz-c',
          characterName: 'Oz',
        }),
        ev('mira', {
          kind: 'treasury',
          direction: 'out',
          unit: 'gp',
          amount: 20,
          characterId: 'm-c',
          characterName: 'Mira',
        }),
        ev('mira', {
          kind: 'treasury',
          direction: 'out',
          unit: 'gp',
          amount: 20,
          characterId: 'm-c',
          characterName: 'Mira',
        }),
        ev('mira', { kind: 'treasury', direction: 'in', unit: 'sp', amount: 5 }),
        ev(DM, { kind: 'treasury', direction: 'in', unit: 'pp', amount: 2 }),
      ],
      ctx,
    );
    expect(assets.treasury).toEqual({ cp: 0, sp: 0, ep: 0, gp: 10, pp: 2 });
    expect(history.map((h) => h.reason)).toEqual([
      undefined,
      undefined,
      'The treasury has only 10 gp',
      'Only the DM adds or removes coins directly',
      undefined,
    ]);
  });

  it('lets the first claim win and allows returning', () => {
    const { assets, history } = replayAssets(
      [
        ev(DM, { kind: 'addLoot', lootId: 'spy', name: 'Spyglass', qty: 1 }),
        ev('mira', { kind: 'claimLoot', lootId: 'spy', characterId: 'm-c', characterName: 'Mira' }),
        ev('oz', { kind: 'claimLoot', lootId: 'spy', characterId: 'oz-c', characterName: 'Oz' }),
        ev('mira', { kind: 'returnLoot', lootId: 'spy' }),
      ],
      ctx,
    );
    expect(history[2]).toMatchObject({ status: 'rejected', reason: 'Mira claimed it first' });
    expect(history[3]!.text).toBe('Mira returned Spyglass');
    expect(assets.loot[0]!.claimedBy).toBeUndefined();
  });

  it('only the DM locks and removes; a lock rejects player changes', () => {
    const { assets, history } = replayAssets(
      [
        boat('mira'),
        ev('mira', { kind: 'removeVehicle', vehicleId: 'boat' }),
        ev('mira', { kind: 'lock', locked: true }),
        ev(DM, { kind: 'lock', locked: true }),
        ev('oz', { kind: 'damageVehicle', vehicleId: 'boat', amount: 30 }),
        ev(DM, { kind: 'damageVehicle', vehicleId: 'boat', amount: 30 }),
        ev(DM, { kind: 'removeVehicle', vehicleId: 'boat' }),
      ],
      ctx,
    );
    expect(history.map((h) => h.reason ?? 'ok')).toEqual([
      'ok',
      'Only the DM removes assets',
      'Only the DM locks assets',
      'ok',
      'Assets are locked',
      'ok',
      'ok',
    ]);
    expect(assets).toMatchObject({ locked: true, vehicles: [] });
  });

  it('a player undoes only their own last change; the DM undoes any without overlap', () => {
    const add = boat();
    const hit = ev('mira', { kind: 'damageVehicle', vehicleId: 'boat', amount: 14 });
    const coins = ev('mira', {
      kind: 'treasury',
      direction: 'in',
      unit: 'gp',
      amount: 3,
      characterId: 'm-c',
      characterName: 'Mira',
    });
    const base = [add, hit, coins];
    let replay = replayAssets(base, ctx);
    expect(canUndo(replay.history, replay.history[1]!, 'mira', ctx)).toBe(false);
    expect(canUndo(replay.history, replay.history[2]!, 'mira', ctx)).toBe(true);
    expect(canUndo(replay.history, replay.history[1]!, 'oz', ctx)).toBe(false);
    expect(canUndo(replay.history, replay.history[1]!, DM, ctx)).toBe(true);
    expect(canUndo(replay.history, replay.history[0]!, DM, ctx)).toBe(false);

    replay = replayAssets([...base, ev(DM, { kind: 'undo', eventId: hit.id })], ctx);
    expect(replay.assets.vehicles[0]!.hp).toBe(100);
    expect(replay.assets.treasury.gp).toBe(3);
    expect(replay.history[1]!.status).toBe('undone');
    expect(replay.history[3]!.text).toBe("Undid: Mermaid's Kiss: took 14 damage (HP 100 → 86)");

    const twice = replayAssets(
      [
        ...base,
        ev('mira', { kind: 'undo', eventId: coins.id }),
        ev('mira', { kind: 'undo', eventId: coins.id }),
      ],
      ctx,
    );
    // Undo again pops the next own change, not the undo itself.
    expect(canUndo(twice.history, twice.history[1]!, 'mira', ctx)).toBe(true);
    expect(twice.history.at(-1)).toMatchObject({
      status: 'rejected',
      reason: 'That change is not in effect',
    });
  });

  it('previews a change without keeping it and skips duplicate event ids', () => {
    const add = boat();
    const preview = previewAssetChange(
      [add, add],
      ev('oz', { kind: 'damageVehicle', vehicleId: 'boat', amount: 8 }),
      ctx,
    );
    expect(preview.text).toContain('below the threshold');
    expect(replayAssets([add, add], ctx).history).toHaveLength(1);
  });
});

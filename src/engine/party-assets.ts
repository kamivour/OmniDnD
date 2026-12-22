import { z } from 'zod';

/**
 * Party assets (M60): vehicles, a shared treasury and unclaimed loot. Every change is an
 * append-only event; each app replays the events in server order to get the same state.
 * A change that does not fit the state at its turn is rejected with a reason, never forced.
 */

export const ASSET_UNITS = ['cp', 'sp', 'ep', 'gp', 'pp'] as const;
export type AssetUnit = (typeof ASSET_UNITS)[number];

const Id = z.string().min(1).max(80);
const Name = z.string().trim().min(1).max(80);
const Count = z.int().nonnegative().max(1_000_000);
const Positive = z.int().positive().max(1_000_000);
const Note = z.string().max(500);

const VehicleStats = {
  name: Name,
  /** Keelboat, wagon, airship: free text. */
  type: z.string().trim().max(40).optional(),
  ac: z.int().min(0).max(40),
  maxHp: Positive,
  threshold: Count,
  speed: z.string().trim().max(40).optional(),
  crew: z.string().trim().max(40).optional(),
  note: Note.optional(),
};

export const AssetChangeSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('addVehicle'), vehicleId: Id, ...VehicleStats }),
  z.strictObject({
    kind: z.literal('editVehicle'),
    vehicleId: Id,
    name: VehicleStats.name.optional(),
    type: VehicleStats.type,
    ac: VehicleStats.ac.optional(),
    maxHp: VehicleStats.maxHp.optional(),
    threshold: VehicleStats.threshold.optional(),
    speed: VehicleStats.speed,
    crew: VehicleStats.crew,
    note: VehicleStats.note,
  }),
  z.strictObject({ kind: z.literal('removeVehicle'), vehicleId: Id }),
  z.strictObject({ kind: z.literal('damageVehicle'), vehicleId: Id, amount: Positive }),
  z.strictObject({ kind: z.literal('repairVehicle'), vehicleId: Id, amount: Positive }),
  z.strictObject({
    kind: z.literal('treasury'),
    direction: z.enum(['in', 'out']),
    unit: z.enum(ASSET_UNITS),
    amount: Positive,
    /** The character whose purse paid or received it; absent when the DM adds or removes. */
    characterId: Id.optional(),
    characterName: Name.optional(),
  }),
  z.strictObject({
    kind: z.literal('addLoot'),
    lootId: Id,
    name: Name,
    qty: Positive,
    /** A catalogue item, so a claim adds the right item to the inventory. */
    itemId: Id.optional(),
    note: Note.optional(),
  }),
  z.strictObject({ kind: z.literal('removeLoot'), lootId: Id }),
  z.strictObject({
    kind: z.literal('claimLoot'),
    lootId: Id,
    characterId: Id,
    characterName: Name,
  }),
  z.strictObject({ kind: z.literal('returnLoot'), lootId: Id }),
  z.strictObject({ kind: z.literal('lock'), locked: z.boolean() }),
  z.strictObject({ kind: z.literal('undo'), eventId: Id }),
]);
export type AssetChange = z.infer<typeof AssetChangeSchema>;

export const AssetEventSchema = z.strictObject({
  id: Id,
  campaignId: Id,
  authorId: Id,
  createdAt: z.string().min(1),
  change: AssetChangeSchema,
});
export type AssetEvent = z.infer<typeof AssetEventSchema>;

export type Vehicle = {
  id: string;
  name: string;
  type?: string;
  ac: number;
  maxHp: number;
  hp: number;
  threshold: number;
  speed?: string;
  crew?: string;
  note?: string;
};

export type Loot = {
  id: string;
  name: string;
  qty: number;
  itemId?: string;
  note?: string;
  claimedBy?: { characterId: string; characterName: string };
};

export type PartyAssets = {
  vehicles: Vehicle[];
  treasury: Record<AssetUnit, number>;
  loot: Loot[];
  locked: boolean;
};

export type AssetHistoryEntry = {
  event: AssetEvent;
  /** What happened, without the author: "Mermaid's Kiss took 14 damage (72 → 58)". */
  text: string;
  status: 'applied' | 'rejected' | 'undone';
  /** Why a change was rejected. */
  reason?: string;
};

export type AssetContext = {
  /** The campaign's DM and co-DMs. */
  dmIds: ReadonlySet<string>;
};

export const emptyAssets = (): PartyAssets => ({
  vehicles: [],
  treasury: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 },
  loot: [],
  locked: false,
});

type Outcome = { ok: true; text: string } | { ok: false; reason: string; text: string };

const reject = (text: string, reason: string): Outcome => ({ ok: false, reason, text });

/** Which vehicle, loot entry or coin a change touches, for the undo overlap rule. */
export function assetKeys(change: AssetChange): string[] {
  switch (change.kind) {
    case 'addVehicle':
    case 'editVehicle':
    case 'removeVehicle':
    case 'damageVehicle':
    case 'repairVehicle':
      return [`vehicle:${change.vehicleId}`];
    case 'treasury':
      return [`coin:${change.unit}`];
    case 'addLoot':
    case 'removeLoot':
    case 'claimLoot':
    case 'returnLoot':
      return [`loot:${change.lootId}`];
    case 'lock':
      return ['lock'];
    case 'undo':
      return [];
  }
}

/** Applies one change to a draft state. The draft is left untouched when it is rejected. */
function applyChange(state: PartyAssets, change: AssetChange, isDm: boolean): Outcome {
  switch (change.kind) {
    case 'addVehicle': {
      const text = `Added ${change.name} (AC ${change.ac}, HP ${change.maxHp}, threshold ${change.threshold})`;
      if (state.vehicles.some((v) => v.id === change.vehicleId))
        return reject(text, 'That vehicle already exists');
      const vehicle: Vehicle = {
        id: change.vehicleId,
        name: change.name,
        ac: change.ac,
        maxHp: change.maxHp,
        hp: change.maxHp,
        threshold: change.threshold,
      };
      for (const key of ['type', 'speed', 'crew', 'note'] as const)
        if (change[key] !== undefined) vehicle[key] = change[key];
      state.vehicles.push(vehicle);
      return { ok: true, text };
    }
    case 'editVehicle': {
      const vehicle = state.vehicles.find((v) => v.id === change.vehicleId);
      if (!vehicle) return reject('Changed a vehicle', 'That vehicle is gone');
      for (const key of [
        'name',
        'type',
        'ac',
        'maxHp',
        'threshold',
        'speed',
        'crew',
        'note',
      ] as const)
        if (change[key] !== undefined) (vehicle as Record<string, unknown>)[key] = change[key];
      vehicle.hp = Math.min(vehicle.hp, vehicle.maxHp);
      return { ok: true, text: `Changed ${vehicle.name}` };
    }
    case 'removeVehicle': {
      const vehicle = state.vehicles.find((v) => v.id === change.vehicleId);
      if (!vehicle) return reject('Removed a vehicle', 'That vehicle is gone');
      if (!isDm) return reject(`Removed ${vehicle.name}`, 'Only the DM removes assets');
      state.vehicles = state.vehicles.filter((v) => v !== vehicle);
      return { ok: true, text: `Removed ${vehicle.name}` };
    }
    case 'damageVehicle': {
      const vehicle = state.vehicles.find((v) => v.id === change.vehicleId);
      if (!vehicle) return reject(`Damage ${change.amount}`, 'That vehicle is gone');
      const result = vehicleDamage(vehicle, change.amount);
      vehicle.hp = result.hp;
      return { ok: true, text: `${vehicle.name}: ${result.text}` };
    }
    case 'repairVehicle': {
      const vehicle = state.vehicles.find((v) => v.id === change.vehicleId);
      if (!vehicle) return reject(`Repair ${change.amount}`, 'That vehicle is gone');
      const before = vehicle.hp;
      vehicle.hp = Math.min(vehicle.maxHp, before + change.amount);
      return {
        ok: true,
        text: `${vehicle.name} repaired ${change.amount} (HP ${before} → ${vehicle.hp})`,
      };
    }
    case 'treasury': {
      const { unit, amount, direction, characterId, characterName } = change;
      const who = characterName ? ` by ${characterName}` : '';
      const text =
        direction === 'in'
          ? `Put ${amount} ${unit} in the treasury${who}`
          : `Took ${amount} ${unit} from the treasury${who}`;
      if (!characterId && !isDm) return reject(text, 'Only the DM adds or removes coins directly');
      if (direction === 'out' && state.treasury[unit] < amount)
        return reject(text, `The treasury has only ${state.treasury[unit]} ${unit}`);
      state.treasury[unit] += direction === 'in' ? amount : -amount;
      return { ok: true, text };
    }
    case 'addLoot': {
      const text = `Added loot: ${change.name}${change.qty > 1 ? ` ×${change.qty}` : ''}`;
      if (state.loot.some((l) => l.id === change.lootId))
        return reject(text, 'That loot already exists');
      const loot: Loot = { id: change.lootId, name: change.name, qty: change.qty };
      if (change.itemId) loot.itemId = change.itemId;
      if (change.note) loot.note = change.note;
      state.loot.push(loot);
      return { ok: true, text };
    }
    case 'removeLoot': {
      const loot = state.loot.find((l) => l.id === change.lootId);
      if (!loot) return reject('Removed loot', 'That loot is gone');
      if (!isDm) return reject(`Removed ${loot.name}`, 'Only the DM removes assets');
      if (loot.claimedBy)
        return reject(`Removed ${loot.name}`, `${loot.claimedBy.characterName} has it`);
      state.loot = state.loot.filter((l) => l !== loot);
      return { ok: true, text: `Removed loot: ${loot.name}` };
    }
    case 'claimLoot': {
      const loot = state.loot.find((l) => l.id === change.lootId);
      if (!loot) return reject('Claimed loot', 'That loot is gone');
      const text = `${change.characterName} claimed ${loot.name}`;
      if (loot.claimedBy) return reject(text, `${loot.claimedBy.characterName} claimed it first`);
      loot.claimedBy = { characterId: change.characterId, characterName: change.characterName };
      return { ok: true, text };
    }
    case 'returnLoot': {
      const loot = state.loot.find((l) => l.id === change.lootId);
      if (!loot) return reject('Returned loot', 'That loot is gone');
      if (!loot.claimedBy) return reject(`Returned ${loot.name}`, 'Nobody has claimed it');
      const text = `${loot.claimedBy.characterName} returned ${loot.name}`;
      delete loot.claimedBy;
      return { ok: true, text };
    }
    case 'lock': {
      const text = change.locked ? 'Locked assets: only the DM changes them' : 'Unlocked assets';
      if (!isDm) return reject(text, 'Only the DM locks assets');
      state.locked = change.locked;
      return { ok: true, text };
    }
    case 'undo':
      throw new Error('Undo is handled by replay');
  }
}

/**
 * Damage to an object with a damage threshold (DMG 2014): a hit below the threshold does
 * nothing; a hit at or above it deals all its damage. HP stops at 0, where it is wrecked.
 */
export function vehicleDamage(
  vehicle: Pick<Vehicle, 'hp' | 'threshold'>,
  amount: number,
): { hp: number; below: boolean; text: string } {
  if (amount < vehicle.threshold)
    return {
      hp: vehicle.hp,
      below: true,
      text: `${amount} damage is below the threshold of ${vehicle.threshold}: no damage`,
    };
  const hp = Math.max(0, vehicle.hp - amount);
  return {
    hp,
    below: false,
    text: `took ${amount} damage (HP ${vehicle.hp} → ${hp})${hp === 0 ? '; wrecked' : ''}`,
  };
}

function replayApplied(events: readonly AssetEvent[], ctx: AssetContext): PartyAssets {
  const state = emptyAssets();
  for (const event of events) {
    const outcome = applyChange(state, event.change, ctx.dmIds.has(event.authorId));
    if (!outcome.ok) throw new Error(`Replay diverged at ${event.id}: ${outcome.reason}`);
  }
  return state;
}

/** Why an undo is refused, or undefined when it may go ahead. */
function undoBlock(
  target: AssetHistoryEntry | undefined,
  authorId: string,
  history: readonly AssetHistoryEntry[],
  ctx: AssetContext,
): string | undefined {
  if (!target) return 'That change is not in the history';
  if (target.event.change.kind === 'undo') return 'An undo cannot be undone';
  if (target.status !== 'applied') return 'That change is not in effect';
  const isDm = ctx.dmIds.has(authorId);
  if (!isDm) {
    if (target.event.authorId !== authorId) return 'You can undo only your own changes';
    const last = [...history]
      .reverse()
      .find(
        (entry) =>
          entry.status === 'applied' &&
          entry.event.authorId === authorId &&
          entry.event.change.kind !== 'undo',
      );
    if (last !== target) return 'You can undo only your last change';
  }
  const keys = new Set(assetKeys(target.event.change));
  const index = history.indexOf(target);
  const later = history
    .slice(index + 1)
    .find(
      (entry) =>
        entry.status === 'applied' &&
        entry.event.change.kind !== 'undo' &&
        assetKeys(entry.event.change).some((key) => keys.has(key)),
    );
  if (later) return 'A later change touched the same thing';
  return undefined;
}

/** Replays events in server order into the current assets and a history, newest last. */
export function replayAssets(
  events: readonly AssetEvent[],
  ctx: AssetContext,
): { assets: PartyAssets; history: AssetHistoryEntry[] } {
  let state = emptyAssets();
  const history: AssetHistoryEntry[] = [];
  const seen = new Set<string>();
  for (const event of events) {
    if (seen.has(event.id)) continue;
    seen.add(event.id);
    const isDm = ctx.dmIds.has(event.authorId);
    const change = event.change;
    if (change.kind === 'undo') {
      const target = history.find((entry) => entry.event.id === change.eventId);
      const text = target ? `Undid: ${target.text}` : 'Undid a change';
      const reason =
        state.locked && !isDm
          ? 'Assets are locked'
          : undoBlock(target, event.authorId, history, ctx);
      if (reason) {
        history.push({ event, text, status: 'rejected', reason });
        continue;
      }
      target!.status = 'undone';
      state = replayApplied(
        history.filter((entry) => entry.status === 'applied').map((entry) => entry.event),
        ctx,
      );
      history.push({ event, text, status: 'applied' });
      continue;
    }
    if (state.locked && !isDm && change.kind !== 'lock') {
      const preview = applyChange(structuredClone(state), change, isDm);
      history.push({ event, text: preview.text, status: 'rejected', reason: 'Assets are locked' });
      continue;
    }
    const draft = structuredClone(state);
    const outcome = applyChange(draft, change, isDm);
    if (outcome.ok) {
      state = draft;
      history.push({ event, text: outcome.text, status: 'applied' });
    } else {
      history.push({ event, text: outcome.text, status: 'rejected', reason: outcome.reason });
    }
  }
  return { assets: state, history };
}

/** What a new change would do now, before it is sent: its text, or why it would be rejected. */
export function previewAssetChange(
  events: readonly AssetEvent[],
  event: AssetEvent,
  ctx: AssetContext,
): AssetHistoryEntry {
  const { history } = replayAssets([...events, event], ctx);
  return history.at(-1)!;
}

/** The author's own change they may undo now, if any. The DM may undo others too. */
export function canUndo(
  history: readonly AssetHistoryEntry[],
  entry: AssetHistoryEntry,
  userId: string,
  ctx: AssetContext,
): boolean {
  return undoBlock(entry, userId, history, ctx) === undefined;
}

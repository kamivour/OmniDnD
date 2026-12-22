import { z } from 'zod';
import { UPKEEP_PERIOD_SECONDS, upkeepLabel } from '../calc/upkeep';
import { formatClock } from '../clock';
import { refId, type LiveState, type Upkeep } from '../schema';
import type { Command } from './runner';
import { block } from './shared';

const UnitSchema = z.enum(['cp', 'sp', 'ep', 'gp', 'pp']);
const PeriodSchema = z.enum(['day', 'week', 'month']);
const NameSchema = z.string().trim().min(1).max(60);
const AmountSchema = z.int().positive().max(1_000_000);

const AddUpkeepPayloadSchema = z.strictObject({
  name: NameSchema,
  unit: UnitSchema,
  amount: AmountSchema,
  period: PeriodSchema,
  /** First due date; defaults to now, so the first payment is due at once. */
  dueAt: z.int().nonnegative().optional(),
  featureId: refId('feature').optional(),
});
export type AddUpkeepPayload = z.infer<typeof AddUpkeepPayloadSchema>;

const EditUpkeepPayloadSchema = z.strictObject({
  id: z.string().min(1),
  name: NameSchema.optional(),
  unit: UnitSchema.optional(),
  amount: AmountSchema.optional(),
  period: PeriodSchema.optional(),
  dueAt: z.int().nonnegative().optional(),
});
export type EditUpkeepPayload = z.infer<typeof EditUpkeepPayloadSchema>;

const UpkeepIdPayloadSchema = z.strictObject({ id: z.string().min(1) });
export type UpkeepIdPayload = z.infer<typeof UpkeepIdPayloadSchema>;

const MAX_UPKEEP = 30;

function find(live: Pick<LiveState, 'upkeep'>, id: string): Upkeep | undefined {
  return live.upkeep?.find((upkeep) => upkeep.id === id);
}

function findDraft(live: LiveState, id: string): Upkeep {
  const upkeep = find(live, id);
  if (!upkeep) throw new Error(`Upkeep ${id} is missing`);
  return upkeep;
}

function uniqueUpkeepId(live: Pick<LiveState, 'upkeep'>, name: string): string {
  const base = `upkeep.${
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'cost'
  }`;
  const ids = new Set((live.upkeep ?? []).map((upkeep) => upkeep.id));
  if (!ids.has(base)) return base;
  let n = 2;
  while (ids.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

const missing = () => [block('That cost is no longer on the list')];

/** Track a recurring cost, such as guild dues. Nothing is paid until the player pays it. */
export const addUpkeep: Command<AddUpkeepPayload> = {
  name: 'addUpkeep',
  check: ({ live }, input) => {
    const parsed = AddUpkeepPayloadSchema.safeParse(input);
    if (!parsed.success) return [block('Cost details are invalid')];
    if ((live.upkeep?.length ?? 0) >= MAX_UPKEEP)
      return [block(`At most ${MAX_UPKEEP} recurring costs`)];
    const { featureId } = parsed.data;
    if (featureId && live.upkeep?.some((upkeep) => upkeep.featureId === featureId))
      return [block('That cost is already on the list')];
    return [];
  },
  apply: (draft, payload, { live }) => {
    const name = payload.name.trim();
    const upkeep: Upkeep = {
      id: uniqueUpkeepId(live, name),
      name,
      unit: payload.unit,
      amount: payload.amount,
      period: payload.period,
      dueAt: payload.dueAt ?? live.clock.seconds,
    };
    if (payload.featureId) upkeep.featureId = payload.featureId;
    (draft.live.upkeep ??= []).push(upkeep);
    return `Cost added: ${upkeepLabel(upkeep)}; due ${formatClock(upkeep.dueAt)}`;
  },
};

export const editUpkeep: Command<EditUpkeepPayload> = {
  name: 'editUpkeep',
  check: ({ live }, input) => {
    const parsed = EditUpkeepPayloadSchema.safeParse(input);
    if (!parsed.success) return [block('Cost details are invalid')];
    if (!find(live, parsed.data.id)) return missing();
    return [];
  },
  apply: (draft, { id, ...change }) => {
    const upkeep = findDraft(draft.live, id);
    if (change.name !== undefined) upkeep.name = change.name.trim();
    if (change.unit !== undefined) upkeep.unit = change.unit;
    if (change.amount !== undefined) upkeep.amount = change.amount;
    if (change.period !== undefined) upkeep.period = change.period;
    if (change.dueAt !== undefined) upkeep.dueAt = change.dueAt;
    return `Cost changed: ${upkeepLabel(upkeep)}; due ${formatClock(upkeep.dueAt)}`;
  },
};

export const removeUpkeep: Command<UpkeepIdPayload> = {
  name: 'removeUpkeep',
  check: ({ live }, input) => {
    const parsed = UpkeepIdPayloadSchema.safeParse(input);
    if (!parsed.success) return [block('Cost details are invalid')];
    return find(live, parsed.data.id) ? [] : missing();
  },
  apply: (draft, { id }) => {
    const upkeep = findDraft(draft.live, id);
    draft.live.upkeep = draft.live.upkeep!.filter((row) => row.id !== id);
    return `Cost removed: ${upkeep.name}`;
  },
};

/** Pay one period from the purse. Other coins are never exchanged automatically. */
export const payUpkeep: Command<UpkeepIdPayload> = {
  name: 'payUpkeep',
  check: ({ live }, input) => {
    const parsed = UpkeepIdPayloadSchema.safeParse(input);
    if (!parsed.success) return [block('Cost details are invalid')];
    const upkeep = find(live, parsed.data.id);
    if (!upkeep) return missing();
    if (live.currency[upkeep.unit] < upkeep.amount)
      return [block(`Not enough ${upkeep.unit}; other coins are not exchanged automatically`)];
    return [];
  },
  apply: (draft, { id }) => {
    const upkeep = findDraft(draft.live, id);
    const before = draft.live.currency[upkeep.unit];
    draft.live.currency[upkeep.unit] = before - upkeep.amount;
    upkeep.dueAt += UPKEEP_PERIOD_SECONDS[upkeep.period];
    return `Paid ${upkeep.name}: ${upkeep.amount} ${upkeep.unit} (${before} → ${before - upkeep.amount}); next due ${formatClock(upkeep.dueAt)}`;
  },
};

/** Move the due date one period without paying; what that means stays the DM's call. */
export const skipUpkeep: Command<UpkeepIdPayload> = {
  name: 'skipUpkeep',
  check: ({ live }, input) => {
    const parsed = UpkeepIdPayloadSchema.safeParse(input);
    if (!parsed.success) return [block('Cost details are invalid')];
    return find(live, parsed.data.id) ? [] : missing();
  },
  apply: (draft, { id }) => {
    const upkeep = findDraft(draft.live, id);
    upkeep.dueAt += UPKEEP_PERIOD_SECONDS[upkeep.period];
    return `Skipped ${upkeep.name} (${upkeep.amount} ${upkeep.unit} not paid); next due ${formatClock(upkeep.dueAt)}`;
  },
};

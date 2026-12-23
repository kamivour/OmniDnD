import { dayNumber } from '../clock';
import { SECONDS_PER_DAY } from '../rules2014';
import type { LiveState, Upkeep } from '../schema';

export type UpkeepPeriod = Upkeep['period'];

/** A month is 30 days, like the Forgotten Realms calendar (D297). */
export const DAYS_PER_MONTH = 30;

export const UPKEEP_PERIOD_SECONDS: Record<UpkeepPeriod, number> = {
  day: SECONDS_PER_DAY,
  week: 7 * SECONDS_PER_DAY,
  month: DAYS_PER_MONTH * SECONDS_PER_DAY,
};

export const UPKEEP_PERIOD_LABEL: Record<UpkeepPeriod, string> = {
  day: 'a day',
  week: 'a week',
  month: 'a month',
};

/** Costs a feature asks for. Only Guild Membership (PHB 2014 Guild Artisan) has one. */
export const FEATURE_UPKEEP: Readonly<
  Record<string, Pick<Upkeep, 'name' | 'unit' | 'amount' | 'period'>>
> = {
  'feature.guild-membership': { name: 'Guild dues', unit: 'gp', amount: 5, period: 'month' },
};

/** "Guild dues: 5 gp a month". */
export function upkeepLabel(upkeep: Pick<Upkeep, 'name' | 'unit' | 'amount' | 'period'>): string {
  return `${upkeep.name}: ${upkeep.amount} ${upkeep.unit} ${UPKEEP_PERIOD_LABEL[upkeep.period]}`;
}

export type DueUpkeep = {
  upkeep: Upkeep;
  /** Payments due now: 1 for the current one, more when periods were missed. */
  count: number;
};

/** Upkeep whose due day has come, oldest first. */
export function dueUpkeep(live: Pick<LiveState, 'upkeep' | 'clock'>): DueUpkeep[] {
  const today = dayNumber(live.clock.seconds);
  return (live.upkeep ?? [])
    .filter((upkeep) => dayNumber(upkeep.dueAt) <= today)
    .map((upkeep) => ({
      upkeep,
      count:
        Math.floor(
          ((today - dayNumber(upkeep.dueAt)) * SECONDS_PER_DAY) /
            UPKEEP_PERIOD_SECONDS[upkeep.period],
        ) + 1,
    }))
    .sort((a, b) => a.upkeep.dueAt - b.upkeep.dueAt);
}

/** Feature costs the character could add, minus ones already tracked. */
export function upkeepOffers(
  featureIds: readonly string[],
  live: Pick<LiveState, 'upkeep'>,
): { featureId: string; upkeep: Pick<Upkeep, 'name' | 'unit' | 'amount' | 'period'> }[] {
  const tracked = new Set((live.upkeep ?? []).map((upkeep) => upkeep.featureId));
  return [...new Set(featureIds)]
    .filter((id) => FEATURE_UPKEEP[id] && !tracked.has(id))
    .map((featureId) => ({ featureId, upkeep: FEATURE_UPKEEP[featureId]! }));
}

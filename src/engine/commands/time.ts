import { dayNumber, formatClock, MAX_DAY } from '../clock';
import type { Command } from './runner';
import { block, passToDay, rangeCheck, warn, withNotes } from './shared';

export interface AdvanceDayPayload {
  /** The day to move to, not a number of days to add. */
  day: number;
}

/** The player or the DM says a new day has come. Never real-world time. */
export const advanceDay: Command<AdvanceDayPayload> = {
  name: 'advanceDay',
  check: ({ live }, { day }) => {
    const checks = rangeCheck('Day', day, 1, MAX_DAY);
    if (checks.length === 0 && day <= dayNumber(live.clock.seconds))
      checks.push(block(`Choose a day after ${formatClock(live.clock.seconds)}`));
    if (live.combat) checks.push(warn('In combat: end combat before a new day'));
    return checks;
  },
  apply: ({ live }, { day }, ctx) => {
    const before = formatClock(live.clock.seconds);
    return withNotes(`${before} → Day ${day}`, passToDay(live, day, ctx));
  },
};

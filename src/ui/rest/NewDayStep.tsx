import { restDurations } from '../../engine/calc/rests';
import { dayNumber, MAX_DAY } from '../../engine/clock';
import { advanceDay } from '../../engine/commands';
import { SECONDS_PER_DAY } from '../../engine/rules2014';
import { useCommand, type CommandFocusTarget } from '../commands/command-context';
import { useCharacter } from '../hooks/useCharacter';

/** Rests never change the day (D302), so the last step after a long rest asks. */
export function NewDayStep({
  onDone,
  returnFocusTo,
}: {
  onDone: () => void;
  returnFocusTo?: CommandFocusTarget;
}) {
  const { state } = useCharacter();
  const { run } = useCommand();
  const today = dayNumber(state.live.clock.seconds);
  const days = Math.max(1, Math.ceil(restDurations(state.campaign).long / SECONDS_PER_DAY));
  const next = Math.min(MAX_DAY, today + days);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="text-sm text-text-muted">
        It is still Day {today}. On a new day, timed effects end and items recharge at dawn.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onDone}
          className="min-h-11 rounded-btn border border-border px-2 text-text"
        >
          Stay on Day {today}
        </button>
        <button
          type="button"
          disabled={next <= today}
          onClick={(event) => {
            event.currentTarget.focus();
            run(advanceDay, { day: next }, returnFocusTo, onDone);
          }}
          className="min-h-11 rounded-btn bg-accent px-2 font-semibold text-bg disabled:opacity-40"
        >
          Go to Day {next}
        </button>
      </div>
    </div>
  );
}

import { restDurations } from '../../engine/calc/rests';
import { dayNumber, MAX_DAY } from '../../engine/clock';
import { advanceDay } from '../../engine/commands';
import { SECONDS_PER_DAY } from '../../engine/rules2014';
import { useCommand, type CommandFocusTarget } from '../commands/command-context';
import { nextDay, useCampaignDay, type CampaignDayActions } from '../party/campaign-day';
import { useCharacter } from '../hooks/useCharacter';

interface Props {
  onDone: () => void;
  returnFocusTo?: CommandFocusTarget;
}

/** Rests never change the day (D302), so the last step after a long rest asks. */
export function NewDayStep(props: Props) {
  const { state } = useCharacter();
  const shared = useCampaignDay(state.campaign);
  const days = Math.max(1, Math.ceil(restDurations(state.campaign).long / SECONDS_PER_DAY));
  return shared?.clock.day === undefined ? (
    <OwnNewDay {...props} days={days} />
  ) : (
    <SharedNewDay onDone={props.onDone} shared={shared} days={days} />
  );
}

/** With a shared campaign day, the DM moves everyone and a player suggests. */
function SharedNewDay({
  onDone,
  shared,
  days,
}: {
  onDone: () => void;
  shared: CampaignDayActions;
  days: number;
}) {
  const { clock, isDm, mine, userId, act } = shared;
  const today = clock.day!;
  // Nights the DM has not confirmed yet add up in the player's one suggestion.
  const next = nextDay(shared, days);
  const kept = isDm ? today : (mine?.day ?? today);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="text-sm text-text-muted">
        The campaign is still on Day {today}.{' '}
        {!userId
          ? 'Sign in to suggest a new day.'
          : isDm
            ? 'A new day moves every character in the campaign.'
            : mine
              ? `You already suggested Day ${mine.day}. Suggest Day ${next} only if this was one more night.`
              : 'You can suggest a new day; the DM decides.'}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onDone}
          className="min-h-11 rounded-btn border border-border px-2 text-text"
        >
          {!userId ? 'Done' : kept > today ? `Keep Day ${kept}` : `Stay on Day ${today}`}
        </button>
        {userId && (
          <button
            type="button"
            disabled={next <= kept}
            onClick={() => {
              act({ kind: isDm ? 'set' : 'propose', day: next });
              onDone();
            }}
            className="min-h-11 rounded-btn bg-accent px-2 font-semibold text-bg disabled:opacity-40"
          >
            {isDm ? 'Go to' : 'Suggest'} Day {next}
          </button>
        )}
      </div>
    </div>
  );
}

function OwnNewDay({ onDone, returnFocusTo, days }: Props & { days: number }) {
  const { state } = useCharacter();
  const { run } = useCommand();
  const today = dayNumber(state.live.clock.seconds);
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

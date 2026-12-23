import { useRef, useState } from 'react';
import { useStore } from 'zustand';
import { registry } from '../../data/registry';
import { dayNumber, formatClock, MAX_DAY } from '../../engine/clock';
import { advanceDay, runCommand } from '../../engine/commands';
import { characterStore } from '../../state/character-store';
import { deviceStore } from '../../state/device-settings';
import { editingAsDm } from '../../state/dm-edits';
import { useCommand } from '../commands/command-context';
import { SectionLabel } from '../components/SectionLabel';
import { Sheet } from '../components/Sheet';
import { useCharacter } from '../hooks/useCharacter';
import { CampaignDayButtons } from '../party/CampaignDay';
import { useCampaignDay, type CampaignDayActions } from '../party/campaign-day';
import { DayPicker } from './DayPicker';

/** The game day follows only the player's choices, never the device clock. */
/** Shown on Home and Explore only when Settings "Show game clock" is on. */
export function GameClockControl() {
  const visible = useStore(deviceStore, (state) => state.gameClock);
  return visible ? <GameClockCard /> : null;
}

function GameClockCard() {
  const { state } = useCharacter();
  const shared = useCampaignDay(state.campaign);
  // Until the DM sets a shared day, every player changes their own (D303).
  return shared?.clock.day === undefined ? <OwnClockCard /> : <SharedClockCard shared={shared} />;
}

function SharedClockCard({ shared }: { shared: CampaignDayActions }) {
  const { state } = useCharacter();
  const { clock, mine, userId } = shared;
  const today = dayNumber(state.live.clock.seconds);
  return (
    <section
      aria-label="Game clock"
      className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface px-3 py-2"
    >
      <div className="min-w-0">
        <SectionLabel>Campaign day</SectionLabel>
        <p className="text-sm text-text">{formatClock(state.live.clock.seconds)}</p>
        {today !== clock.day && (
          <p className="text-xs text-text-muted">
            The campaign is on Day {clock.day}. This character follows on the next sync.
          </p>
        )}
        {mine && (
          <p className="text-xs text-text-muted">You suggested Day {mine.day}. The DM decides.</p>
        )}
        {!userId && (
          <p className="text-xs text-text-muted">Sign in to change or suggest the day.</p>
        )}
      </div>
      {userId && <CampaignDayButtons shared={shared} />}
    </section>
  );
}

function OwnClockCard() {
  const { state } = useCharacter();
  const { run } = useCommand();
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const today = dayNumber(state.live.clock.seconds);
  return (
    <section
      aria-label="Game clock"
      className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface px-3 py-2"
    >
      <div>
        <SectionLabel>Game clock</SectionLabel>
        <p className="text-sm text-text">{formatClock(state.live.clock.seconds)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={today >= MAX_DAY}
          onClick={(event) => run(advanceDay, { day: today + 1 }, event.currentTarget)}
          className="min-h-11 rounded-btn border border-border px-3 text-sm text-accent disabled:opacity-40"
        >
          +1 day
        </button>
        <button
          ref={opener}
          type="button"
          disabled={today >= MAX_DAY}
          onClick={() => setOpen(true)}
          className="min-h-11 rounded-btn border border-border px-3 text-sm text-accent disabled:opacity-40"
        >
          Choose day
        </button>
      </div>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Choose the day"
        description="Effects that run out end, and items that recharge at dawn recharge once."
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener.current?.focus();
        }}
      >
        {open && (
          <DayPicker
            after={today}
            initial={today + 1}
            submitLabel={(day) => (day === undefined ? 'Change day' : `Go to Day ${day}`)}
            onCancel={() => setOpen(false)}
            onSubmit={(day, control) => {
              control.focus();
              run(
                advanceDay,
                { day },
                () => opener.current,
                () => setOpen(false),
              );
            }}
            preview={(day) => <DayPreview day={day} />}
          />
        )}
      </Sheet>
    </section>
  );
}

/** What the day change would end and recharge, in the words of its log line. */
function DayPreview({ day }: { day: number }) {
  const { state } = useCharacter();
  const automation = useStore(characterStore, (store) => store.automation);
  const result = runCommand(advanceDay, state, { day }, registry, {
    eventId: 'preview.advance-day',
    realTime: '1970-01-01T00:00:00.000Z',
    automation,
    dmPreview: editingAsDm(state.build.id),
    force: true,
  });
  return (
    <section
      aria-label="Day preview"
      className="rounded-card border border-border bg-surface p-3 text-sm"
    >
      {result.result === 'ok' ? (
        <p className="text-text wrap-anywhere">{result.event.text}</p>
      ) : (
        <ul role="alert" className="space-y-1 text-warn">
          {result.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

import { useRef, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { Link } from 'react-router';
import { suggestionGroups, type DayChange } from '../../engine/campaign-clock';
import { dayNumber, MAX_DAY } from '../../engine/clock';
import type { Campaign } from '../../engine/schema';
import type { CharacterRecord } from '../../state/character-store';
import { autoSync } from '../../sync/service';
import { Sheet } from '../components/Sheet';
import { DayPicker } from '../time/DayPicker';
import {
  CAMPAIGN_DAY_ID,
  nextDay,
  notRestored,
  useCampaignDay,
  type CampaignDayActions,
} from './campaign-day';

const button = 'min-h-11 rounded-btn border border-border px-3 text-sm disabled:opacity-40';
const SHOWN = 10;

/** The one day the whole party shares (M61): the DM moves it, players suggest. */
export function CampaignDay({
  campaign,
  records,
}: {
  campaign: Campaign;
  /** The party's characters; the one furthest ahead gives the default start day. */
  records: readonly CharacterRecord[];
}) {
  const shared = useCampaignDay(campaign);
  if (!shared) return null;
  const { clock, isDm, userId, waiting, error } = shared;
  const lost = records.flatMap((record) => {
    const text = record.build.partyOwner ? undefined : notRestored(record.events, clock);
    return text ? [{ id: record.build.id, name: record.build.name, text }] : [];
  });
  return (
    <section
      id={CAMPAIGN_DAY_ID}
      tabIndex={-1}
      aria-label="Campaign day"
      className="flex min-w-0 flex-col gap-3 rounded-card border border-border bg-surface p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h2 className="text-sm text-text-muted">Campaign day</h2>
          <p className="font-display text-xl">
            {clock.day === undefined ? 'Not set' : `Day ${clock.day}`}
          </p>
        </div>
        {userId && clock.day !== undefined && <CampaignDayButtons shared={shared} />}
      </div>
      {!userId ? (
        <p className="text-sm text-text-muted">Sign in to change the campaign day.</p>
      ) : clock.day === undefined ? (
        isDm ? (
          <StartDay
            initial={Math.max(1, ...records.map((r) => dayNumber(r.live.clock.seconds)))}
            onStart={(day) => shared.act({ kind: 'start', day })}
          />
        ) : (
          <p className="text-sm text-text-muted">
            The DM has not set a shared day yet. Until then, each player changes the day of their
            own character.
          </p>
        )
      ) : (
        <Suggestions shared={shared} />
      )}
      {userId && isDm && clock.last && (
        <button
          type="button"
          onClick={() => shared.act({ kind: 'undo', eventId: clock.last!.id })}
          className={`${button} self-start`}
        >
          {clock.last.from === undefined
            ? 'Undo: no shared day'
            : `Undo: back to Day ${clock.last.from}`}
        </button>
      )}
      {lost.map((row) => (
        <p key={row.id} className="text-sm text-warn wrap-anywhere">
          {row.name}: {row.text}
        </p>
      ))}
      {(waiting > 0 || error) && (
        <p role="status" className="text-sm text-text-muted">
          {waiting > 0 && `${waiting === 1 ? '1 change' : `${waiting} changes`} waiting to send. `}
          {error && <span className="text-warn">{error} </span>}
          <button
            type="button"
            onClick={() => void autoSync.syncNow()}
            className="min-h-11 text-accent underline"
          >
            Sync now
          </button>
        </p>
      )}
      {clock.changes.length > 0 && (
        <details className="text-sm">
          <summary className="flex min-h-11 cursor-pointer items-center text-text-muted">
            Day history
          </summary>
          <ul className="flex flex-col">
            {clock.changes
              .slice(-SHOWN)
              .toReversed()
              .map((change) => (
                <li key={change.id} className="border-t border-border py-2 wrap-anywhere">
                  {shared.nameOf(change.authorId)}: {changeText(change)}
                  <span className="block text-xs text-text-muted">
                    {new Date(change.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function changeText({ kind, day, from }: DayChange): string {
  if (kind === 'start') return `started on Day ${day}`;
  if (kind === 'set') return `Day ${from} → Day ${day}`;
  return day === undefined ? 'undid the start day' : `undid Day ${from}, back to Day ${day}`;
}

function StartDay({ initial, onStart }: { initial: number; onStart: (day: number) => void }) {
  return (
    <>
      <p className="text-sm text-text-muted">
        Choose the day it is now. Every character moves to it and no time passes: running effects
        keep the time they have left. After that, only the DM and co-DMs change the day, and players
        can suggest one.
      </p>
      <DayPicker
        // Characters that arrive with a sync can raise the default.
        key={initial}
        after={0}
        initial={initial}
        submitLabel={(day) => (day === undefined ? 'Start' : `Start on Day ${day}`)}
        onSubmit={onStart}
      />
    </>
  );
}

/** The DM moves the day; a player's same two buttons send a suggestion. */
export function CampaignDayButtons({ shared }: { shared: CampaignDayActions }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const { clock, isDm, act } = shared;
  const today = clock.day ?? 0;
  const next = nextDay(shared);
  const send = (day: number) => act({ kind: isDm ? 'set' : 'propose', day });
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={next <= Math.max(today, isDm ? 0 : (shared.mine?.day ?? 0))}
        onClick={() => send(next)}
        className={`${button} text-accent`}
      >
        {isDm ? '+1 day' : `Suggest Day ${next}`}
      </button>
      <button
        ref={opener}
        type="button"
        disabled={today >= MAX_DAY}
        onClick={() => setOpen(true)}
        className={`${button} text-accent`}
      >
        Choose day
      </button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title={isDm ? 'Choose the campaign day' : 'Suggest a day'}
        description={
          isDm
            ? 'Every character in the campaign moves to this day. Effects that run out end, and items that recharge at dawn recharge once.'
            : 'The DM sees your suggestion and decides. It replaces your earlier one.'
        }
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener.current?.focus();
        }}
      >
        {open && (
          <DayPicker
            after={today}
            initial={next}
            submitLabel={(day) =>
              day === undefined
                ? isDm
                  ? 'Change day'
                  : 'Suggest'
                : `${isDm ? 'Go to' : 'Suggest'} Day ${day}`
            }
            onCancel={() => setOpen(false)}
            onSubmit={(day) => {
              send(day);
              setOpen(false);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}

function Suggestions({ shared }: { shared: CampaignDayActions }) {
  const { clock, isDm, userId, mine, nameOf, act } = shared;
  const groups = suggestionGroups(clock.suggestions);
  const rejected = clock.rejected.find((row) => row.userId === userId);
  return (
    <>
      {groups.length > 0 && (
        <ul aria-label="Suggested days" className="flex flex-col">
          {groups.map(({ day, userIds }) => (
            <li
              key={day}
              className="flex flex-wrap items-center gap-2 border-t border-border py-2 text-sm"
            >
              <span className="min-w-0 flex-1 basis-40 wrap-anywhere">
                <span className="font-semibold">Day {day}</span>: {userIds.map(nameOf).join(', ')}
              </span>
              {userId && isDm && (
                <div className="ml-auto flex gap-2">
                  <button
                    type="button"
                    onClick={() => act({ kind: 'set', day })}
                    className={`${button} text-accent`}
                  >
                    Go to Day {day}
                  </button>
                  <button
                    type="button"
                    aria-label={`Reject Day ${day}`}
                    onClick={() => act({ kind: 'reject', day })}
                    className={button}
                  >
                    Reject
                  </button>
                </div>
              )}
              {userId && !isDm && day === mine?.day && (
                <button
                  type="button"
                  aria-label="Cancel my suggestion"
                  onClick={() => act({ kind: 'cancel' })}
                  className={button}
                >
                  Cancel
                </button>
              )}
              {userId && !isDm && day !== mine?.day && (
                <button
                  type="button"
                  aria-label={`Agree with Day ${day}`}
                  onClick={() => act({ kind: 'propose', day })}
                  className={`${button} text-accent`}
                >
                  Agree
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {rejected && !isDm && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="min-w-0 flex-1">The DM turned down Day {rejected.day}.</span>
          <button type="button" onClick={() => act({ kind: 'cancel' })} className={button}>
            Dismiss
          </button>
        </p>
      )}
      {groups.length === 0 && !rejected && (
        <p className="text-sm text-text-muted">
          {isDm
            ? 'Players can suggest a day here when the calendar is behind.'
            : 'Is it a later day? Suggest one; the DM decides.'}
        </p>
      )}
    </>
  );
}

/** Reminds the DM that players suggested a day. Nothing for players or when none wait. */
export function DaySuggestionBadge({
  campaign,
  className = '',
}: {
  campaign: Campaign;
  className?: string;
}) {
  const shared = useCampaignDay(campaign);
  const count = shared?.clock.suggestions.length ?? 0;
  if (!shared?.isDm || count === 0) return null;
  return (
    <Link
      to={`/campaigns/${encodeURIComponent(campaign.id)}/party#${CAMPAIGN_DAY_ID}`}
      aria-label={`${count === 1 ? '1 day suggestion' : `${count} day suggestions`} for ${campaign.name}`}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-btn border border-accent bg-surface px-3 text-xs text-accent ${className}`}
    >
      <CalendarClock size={14} aria-hidden />
      New day?
      <span className="font-semibold">{count}</span>
    </Link>
  );
}

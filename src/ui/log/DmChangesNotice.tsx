import { ShieldCheck } from 'lucide-react';
import { markDmSeen, useDmSeen } from '../../state/dm-seen';
import { useCharacter } from '../hooks/useCharacter';
import { LogList } from '../components/LogList';
import { dmLogEntries } from './log-model';

/** "The DM changed N things" on Home until the player taps Seen (M57 T6). */
export function DmChangesNotice() {
  const { characterId, events, state } = useCharacter();
  const seen = useDmSeen(characterId);
  if (state.build.partyOwner) return null;
  const unseen = dmLogEntries(events).filter((entry) => !seen.has(entry.id));
  if (unseen.length === 0) return null;
  return (
    <section
      aria-label="Changes from the DM"
      className="flex flex-col gap-2 rounded-card border border-accent bg-surface p-3 text-sm"
    >
      <div className="flex flex-wrap items-center gap-2">
        <ShieldCheck size={18} aria-hidden className="text-accent" />
        <h2 className="min-w-0 flex-1 font-semibold">
          The DM changed {unseen.length === 1 ? '1 thing' : `${unseen.length} things`}
        </h2>
        <button
          type="button"
          onClick={() =>
            void markDmSeen(
              characterId,
              unseen.map((entry) => entry.id),
            )
          }
          className="inline-flex min-h-11 items-center rounded-btn border border-border px-3 text-sm hover:bg-surface-2"
        >
          Seen
        </button>
      </div>
      <LogList entries={unseen.slice(0, 5)} label="Unseen DM changes" />
      {unseen.length > 5 && (
        <p className="text-xs text-text-muted">
          {unseen.length - 5} more in the log under From DM.
        </p>
      )}
    </section>
  );
}

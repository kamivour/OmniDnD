import { entityIdOf, useDmEdits } from '../../state/dm-edits';
import { usePartyState } from '../../state/party-store';
import { groupDmEdits } from './dm-history';
import { undoStateOf, undoStateText } from '../log/dm-undo';

const STATUS = {
  waiting: { label: 'Waiting', className: 'text-text-muted' },
  applied: { label: 'Applied', className: 'text-accent' },
  failed: { label: 'Failed', className: 'text-warn' },
} as const;

export function DmHistory({
  characterId,
  campaignId,
  ownerId,
}: {
  characterId: string;
  campaignId: string;
  ownerId: string;
}) {
  const party = usePartyState();
  const unsent = useDmEdits().sessions[characterId]?.pending.length ?? 0;
  const entityId = entityIdOf(characterId, campaignId, ownerId);
  const groups = groupDmEdits(
    party.dmEdits.filter(
      (edit) =>
        edit.campaignId === campaignId && edit.characterId === entityId && edit.ownerId === ownerId,
    ),
  );
  const nameOf = (userId: string) =>
    party.members.find((member) => member.userId === userId && member.campaignId === campaignId)
      ?.name || 'A former DM';
  return (
    <section
      id="party-reader-dm-history"
      aria-labelledby="party-reader-dm-history-title"
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-3 text-sm sm:p-4"
    >
      <h2 id="party-reader-dm-history-title" className="text-base font-semibold">
        DM history
      </h2>
      <p className="text-xs text-text-muted">
        Changes the DM and co-DMs sent. They apply when the player&apos;s app syncs.
        {unsent > 0 ? ` ${unsent} more wait on this device until you send them.` : ''}
      </p>
      {groups.length === 0 ? (
        <p className="text-text-muted">No changes sent yet.</p>
      ) : (
        <ol className="flex flex-col gap-3" aria-label="Sent changes">
          {groups.map((group) => {
            const first = group[0]!;
            return (
              <li key={first.groupId} className="rounded-btn border border-border bg-bg p-2">
                <p className="text-xs text-text-muted">
                  {new Date(first.createdAt).toLocaleString()} · by {nameOf(first.authorId)}
                </p>
                {first.note && <p className="wrap-anywhere">{first.note}</p>}
                <ul className="mt-1 flex flex-col gap-1">
                  {group.map((edit) => {
                    const state = edit.result?.status ?? 'waiting';
                    return (
                      <li key={edit.id} className="flex flex-wrap items-baseline gap-x-2">
                        <span className="min-w-0 flex-1 wrap-anywhere">{edit.text}</span>
                        <span className={`text-xs font-semibold ${STATUS[state].className}`}>
                          {STATUS[state].label}
                        </span>
                        {(() => {
                          const undo = undoStateText(undoStateOf(edit.id, party.dmUndos));
                          return undo ? (
                            <span className="basis-full text-xs text-text-muted wrap-anywhere">
                              {undo}
                            </span>
                          ) : null;
                        })()}
                        {edit.result?.reason && (
                          <span className="basis-full text-xs text-warn wrap-anywhere">
                            {edit.result.reason}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

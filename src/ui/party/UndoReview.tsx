import { useState } from 'react';
import { useStore } from 'zustand';
import { characterStore } from '../../state/character-store';
import { entityIdOf } from '../../state/dm-edits';
import { usePartyState } from '../../state/party-store';
import { autoSync, useAccountSession } from '../../sync/service';
import type { RemoteUndoRequest } from '../../sync/provider';
import { inputClass } from '../components/fields';

const button =
  'inline-flex min-h-11 items-center justify-center rounded-btn border border-border px-3 text-sm hover:bg-surface-2 disabled:opacity-40';

/** Waiting undo requests for the DM and co-DMs to accept or reject (M58 T3, D291). */
export function UndoReview({ campaignId }: { campaignId: string }) {
  const party = usePartyState();
  const characters = useStore(characterStore, (state) => state.characters);
  const waiting = party.dmUndos.filter(
    (request) => request.campaignId === campaignId && !request.decision,
  );
  if (waiting.length === 0) return null;
  const nameOf = (userId: string) =>
    party.members.find((member) => member.campaignId === campaignId && member.userId === userId)
      ?.name || 'A player';
  const characterOf = (request: RemoteUndoRequest) => {
    const edit = party.dmEdits.find((row) => row.id === request.editIds[0]);
    if (!edit) return undefined;
    return Object.entries(characters).find(
      ([id, record]) =>
        record.build.partyOwner?.userId === request.ownerId &&
        entityIdOf(id, campaignId, request.ownerId) === edit.characterId,
    )?.[1].build.name;
  };
  return (
    <section
      id="undo-requests"
      aria-labelledby="undo-requests-title"
      className="flex flex-col gap-3 rounded-card border border-accent bg-surface p-3 text-sm sm:p-4"
    >
      <h2 id="undo-requests-title" className="text-base font-semibold">
        {waiting.length === 1
          ? '1 undo request waiting'
          : `${waiting.length} undo requests waiting`}
      </h2>
      <ul className="flex flex-col gap-3">
        {waiting.map((request) => (
          <UndoRequestCard
            key={request.id}
            request={request}
            owner={nameOf(request.ownerId)}
            character={characterOf(request)}
            changes={request.editIds.map(
              (id) => party.dmEdits.find((edit) => edit.id === id)?.text ?? 'A change',
            )}
          />
        ))}
      </ul>
    </section>
  );
}

function UndoRequestCard({
  request,
  owner,
  character,
  changes,
}: {
  request: RemoteUndoRequest;
  owner: string;
  character: string | undefined;
  changes: string[];
}) {
  const { provider } = useAccountSession();
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const decide = async (accept: boolean) => {
    if (!provider) return;
    setBusy(true);
    setError('');
    try {
      await provider.decideDmUndo(request.id, accept, reply.trim());
      await autoSync.syncNow();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  const label = character ? `${owner} · ${character}` : owner;
  return (
    <li
      aria-label={`Undo request from ${label}`}
      className="flex flex-col gap-2 rounded-btn border border-border bg-bg p-2"
    >
      <p className="text-xs text-text-muted">
        {new Date(request.createdAt).toLocaleString()} · {label}
      </p>
      <ul className="list-disc pl-5">
        {changes.map((text, index) => (
          <li key={`${request.editIds[index]}`} className="wrap-anywhere">
            {text}
          </li>
        ))}
      </ul>
      <p className="wrap-anywhere">
        <span className="text-text-muted">Reason: </span>
        {request.reason}
      </p>
      <label className="flex flex-col gap-1 text-xs text-text-muted">
        Reply (optional)
        <input
          className={inputClass}
          maxLength={2000}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-warn">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} disabled={busy} onClick={() => void decide(true)}>
          Accept undo
        </button>
        <button type="button" className={button} disabled={busy} onClick={() => void decide(false)}>
          Reject
        </button>
      </div>
    </li>
  );
}

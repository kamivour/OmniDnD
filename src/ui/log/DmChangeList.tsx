import { useState } from 'react';
import { isCampaignDayEvent } from '../../engine/commands/campaign-day';
import type { LogEvent } from '../../engine/schema';
import { usePartyState } from '../../state/party-store';
import { autoSync, useAccountSession } from '../../sync/service';
import { Field, inputClass } from '../components/fields';
import { useToast } from '../components/toast-context';
import { canAskUndo, undoStateOf, undoStateText } from './dm-undo';
import { patchChanges } from './log-model';

const button =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-btn border border-border px-3 text-sm hover:bg-surface-2 disabled:opacity-40';

/** The From DM log: each DM change, its undo state, and "Ask to undo" for one group (M58 T2). */
export function DmChangeList({
  events,
  campaignId,
}: {
  events: readonly LogEvent[];
  campaignId: string;
}) {
  const party = usePartyState();
  const { provider } = useAccountSession();
  const toast = useToast();
  const [picked, setPicked] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const changes = events.filter((event) => event.dm).toReversed();
  const group = changes.find((event) => event.id === picked[0])?.dm?.groupId;

  const ask = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason.trim() || picked.length === 0) return;
    if (!provider) {
      setError('Sign in to ask the DM.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await provider.requestDmUndo({
        id: crypto.randomUUID(),
        campaignId,
        editIds: picked,
        reason: reason.trim(),
      });
      setPicked([]);
      setReason('');
      toast({ text: 'Undo request sent to the DM.' });
      await autoSync.syncNow();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <ol aria-label="Changes from the DM" className="flex min-w-0 flex-col divide-y divide-border">
        {changes.map((change) => {
          const state = undoStateOf(change.id, party.dmUndos);
          const status = undoStateText(state);
          const campaignDay = isCampaignDayEvent(change);
          const eligible =
            !campaignDay &&
            canAskUndo(state, change.undoneBy !== undefined) &&
            (!group || change.dm?.groupId === group);
          const checked = picked.includes(change.id);
          return (
            <li key={change.id} className="flex gap-3 py-2">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0"
                aria-label={`Pick ${change.text}`}
                disabled={!eligible && !checked}
                checked={checked}
                onChange={() =>
                  setPicked((current) =>
                    checked ? current.filter((id) => id !== change.id) : [...current, change.id],
                  )
                }
              />
              <div className="min-w-0 flex-1 text-sm">
                <p className="text-xs text-text-muted">
                  {new Date(change.realTime).toLocaleString()}
                </p>
                <p
                  className={`wrap-anywhere ${change.undoneBy ? 'text-text-muted line-through' : 'text-text'}`}
                >
                  {change.text}
                </p>
                <p className="text-xs text-accent">
                  By {change.dm?.by || 'The DM'}
                  {change.dm?.note ? (
                    <span className="text-text-muted"> · {change.dm.note}</span>
                  ) : null}
                </p>
                <ul className="text-xs text-text-muted" aria-label="Changed values">
                  {patchChanges(change).map((line) => (
                    <li key={line} className="wrap-anywhere">
                      {line}
                    </li>
                  ))}
                </ul>
                {campaignDay && !change.undoneBy && (
                  <p className="text-xs text-text-muted">
                    The DM changes the campaign day on the Party screen, for everyone at once.
                  </p>
                )}
                {status && <p className="text-xs text-warn wrap-anywhere">{status}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {changes.length > 0 && (
        <form onSubmit={(event) => void ask(event)} className="flex flex-col gap-2">
          <p className="text-xs text-text-muted">
            Pick changes from one group to ask the DM to undo them. The DM decides.
          </p>
          <Field label="Reason for the DM" htmlFor="dm-undo-reason">
            <textarea
              id="dm-undo-reason"
              className={inputClass}
              rows={2}
              maxLength={2000}
              required
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </Field>
          {error && (
            <p role="alert" className="text-sm text-warn">
              {error}
            </p>
          )}
          <button
            type="submit"
            className={button}
            disabled={busy || picked.length === 0 || !reason.trim()}
          >
            Ask to undo{picked.length > 0 ? ` (${picked.length})` : ''}
          </button>
        </form>
      )}
    </div>
  );
}

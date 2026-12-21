import { useState, useSyncExternalStore } from 'react';
import { Send, ShieldCheck } from 'lucide-react';
import { discardDmEdit, finishDmSend, stopDmEdit, type DmEditSession } from '../../state/dm-edits';
import { autoSync, useAccountSession } from '../../sync/service';
import { Field, inputClass } from '../components/fields';
import { Sheet } from '../components/Sheet';
import { useToast } from '../components/toast-context';

const button =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-btn border border-border px-3 text-sm hover:bg-surface-2 disabled:opacity-40';

function subscribeOnline(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

const changes = (count: number) => `${count} unsent change${count === 1 ? '' : 's'}`;

/** Shown above the character screens while the DM edits a member's character (M57 T3). */
export function DmEditBanner({ session }: { session: DmEditSession }) {
  const toast = useToast();
  const { provider } = useAccountSession();
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);
  const [sending, setSending] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const owner = session.ownerName || 'the player';
  const count = session.pending.length;

  const send = async () => {
    if (!provider) {
      setError('Sign in to send changes.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      try {
        await provider.sendDmEdits({
          campaignId: session.campaignId,
          characterId: session.entityId,
          groupId: crypto.randomUUID(),
          note: note.trim(),
          edits: session.pending.map(({ id, command, payload, force, text }) => ({
            id,
            command,
            payload,
            force,
            text,
          })),
        });
      } catch (cause) {
        // A retry after a lost reply finds the changes already on the server.
        if (!String(cause).includes('duplicate key')) throw cause;
      }
      await finishDmSend(session.characterId);
      setSending(false);
      toast({ text: `Sent ${changes(count).replace('unsent ', '')} to ${owner}.` });
      void autoSync.syncNow();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Editing as DM"
      className="flex flex-wrap items-center gap-2 border-b border-accent bg-surface px-3 py-2 text-sm"
    >
      <p className="flex min-w-0 flex-1 basis-full items-center gap-2 sm:basis-0">
        <ShieldCheck size={18} aria-hidden className="shrink-0 text-accent" />
        <span className="min-w-0 wrap-anywhere">
          Editing <span className="font-semibold">{owner}</span>&apos;s character ·{' '}
          <span data-testid="dm-unsent">{changes(count)}</span>
        </span>
      </p>
      {session.dropped > 0 && (
        <p className="basis-full text-xs text-warn">
          {session.dropped === 1 ? 'One unsent change' : `${session.dropped} unsent changes`} no
          longer fit the latest copy and were removed.
        </p>
      )}
      <button
        type="button"
        className={button}
        disabled={count === 0}
        onClick={() => {
          setError('');
          setSending(true);
        }}
      >
        <Send size={16} aria-hidden /> Send changes
      </button>
      <button type="button" className={button} onClick={() => void stopDmEdit(session.characterId)}>
        Stop editing
      </button>
      {count > 0 && (
        <button type="button" className={button} onClick={() => setDiscarding(true)}>
          Discard
        </button>
      )}

      <Sheet open={sending} onOpenChange={setSending} title="Send changes">
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-text-muted">
            {owner}&apos;s app applies these the next time it syncs. Every change is recorded.
          </p>
          <ol className="list-decimal pl-5" aria-label="Unsent changes">
            {session.pending.map((edit) => (
              <li key={edit.id} className="wrap-anywhere">
                {edit.text}
              </li>
            ))}
          </ol>
          <Field label="Note (optional)" htmlFor="dm-edit-note">
            {
              <textarea
                id="dm-edit-note"
                className={inputClass}
                rows={2}
                maxLength={2000}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            }
          </Field>
          {!online && (
            <p className="text-warn">Offline. Changes stay on this device until you send them.</p>
          )}
          {error && (
            <p role="alert" className="text-warn">
              {error}
            </p>
          )}
          <button
            type="button"
            className={button}
            disabled={busy || !online || count === 0}
            onClick={() => void send()}
          >
            <Send size={16} aria-hidden /> Send to {owner}
          </button>
        </div>
      </Sheet>

      <Sheet open={discarding} onOpenChange={setDiscarding} title="Discard unsent changes?">
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-text-muted">
            {changes(count)} will be thrown away. {owner}&apos;s character stays as it was.
          </p>
          <button
            type="button"
            className={button}
            onClick={() => {
              setDiscarding(false);
              void discardDmEdit(session.characterId);
            }}
          >
            Discard changes
          </button>
        </div>
      </Sheet>
    </div>
  );
}

import { useEffect, useId, useRef, useState } from 'react';
import { registryFor } from '../../data/registry';
import { hitFollowUpEffect, resolveHitFollowUp } from '../../engine/commands';
import { CONDITIONS, type Condition } from '../../engine/rules2014';
import { useCommand } from '../commands/command-context';
import { useCharacter } from '../hooks/useCharacter';

export const HIT_FOLLOW_UPS_ID = 'hit-follow-ups';

/**
 * A logged hit with a source asks whether it left a condition. Nothing is recorded until the
 * player confirms what the table decided; the queue lives in the character, so it survives reload.
 */
export function HitFollowUpBanner() {
  const { state, events } = useCharacter();
  const { run } = useCommand();
  const id = useId();
  const container = useRef<HTMLElement>(null);
  const restoreFocus = useRef(false);
  const [condition, setCondition] = useState<Condition | ''>('');
  const queue = state.live.hitFollowUps ?? [];
  const first = queue[0];

  useEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    (container.current ?? document.getElementById('character-workspace'))?.focus();
  }, [events]);

  if (!first) return null;
  const suggested = hitFollowUpEffect(registryFor(state.build), first);
  const gives = suggested.conditions ?? [];
  const canRecord = condition !== '' || gives.length > 0 || (suggested.modifiers?.length ?? 0) > 0;
  const resolve = (outcome: 'record' | 'dismiss') => {
    run(
      resolveHitFollowUp,
      outcome === 'record'
        ? { id: first.id, outcome, conditions: condition ? [condition] : [] }
        : { id: first.id, outcome },
      container.current ?? undefined,
      () => {
        restoreFocus.current = true;
        setCondition('');
      },
    );
  };

  return (
    <section
      ref={container}
      id={HIT_FOLLOW_UPS_ID}
      tabIndex={-1}
      aria-label="Hit follow-ups"
      className="flex min-w-0 flex-wrap items-center gap-3 border-b border-border bg-surface px-4 py-3 lg:px-6"
    >
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-sm break-words text-text">
          After the hit from {first.name}
          {gives.length > 0 && <>: {gives.join(', ')}</>}
        </p>
        <p className="text-xs text-text-muted">
          {queue.length > 1 ? `${queue.length} waiting. ` : ''}Record it only if the table confirmed
          it.
        </p>
      </div>
      <label className="flex min-w-0 items-center gap-2 text-sm text-text">
        <span className="shrink-0">{gives.length > 0 ? 'Also' : 'Condition'}</span>
        <select
          id={`${id}-condition`}
          value={condition}
          onChange={(event) => setCondition(event.target.value as Condition | '')}
          className="min-h-11 min-w-0 rounded-btn border border-border bg-surface-2 px-2 text-text capitalize"
        >
          <option value="">None</option>
          {CONDITIONS.filter((entry) => !gives.includes(entry)).map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
      </label>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!canRecord}
          onClick={(event) => {
            event.currentTarget.focus();
            resolve('record');
          }}
          className="min-h-11 rounded-btn border border-border bg-surface-2 px-3 font-semibold text-text disabled:opacity-40"
        >
          {gives.length > 0 ? 'Record effect' : 'Record condition'}
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.focus();
            resolve('dismiss');
          }}
          className="min-h-11 rounded-btn border border-border px-3 text-text-muted"
        >
          Dismiss
        </button>
      </div>
    </section>
  );
}
